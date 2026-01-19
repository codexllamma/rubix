from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json
import base64
import cv2
import numpy as np
import mediapipe as mp
import asyncio

app = FastAPI()

# 1. FIX: Add CORS Middleware to allow Port 3000 and 3001
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In a hackathon, '*' is safest to avoid blocked calls
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# main.py
class ConnectionManager:
    def __init__(self):
        # We use a set to ensure no duplicate connections
        self.active_connections: set[WebSocket] = set()

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.add(websocket)
        print(f"✅ New connection. Current pool: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.discard(websocket)
        print(f"❌ Disconnect. Current pool: {len(self.active_connections)}")

    async def broadcast(self, message: dict):
        # We loop through EVERYONE. If Student sends a frame, 
        # the Proctor will receive the result here.
        for connection in list(self.active_connections):
            try:
                await connection.send_json(message)
            except Exception:
                # If a connection is dead, remove it
                self.active_connections.discard(connection)

manager = ConnectionManager()

# 2. Initialize MediaPipe
mp_face_mesh = mp.solutions.face_mesh
# max_num_faces=2 allows us to detect if a second person is in frame
face_mesh = mp_face_mesh.FaceMesh(
    static_image_mode=False, 
    max_num_faces=2, 
    refine_landmarks=True
)

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Receive data from Student
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if 'image' in message:
                try:
                    # 1. Strip the header and decode
                    encoded_data = message['image'].split(',')[1]
                    image_bytes = base64.b64decode(encoded_data)
                    
                    # 2. Use np.frombuffer but EXPLICITLY set dtype and ensure it's a numpy array
                    nparr = np.frombuffer(image_bytes, dtype=np.uint8)
                    
                    # 3. Decode into OpenCV frame
                    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                    
                    if frame is None or frame.size == 0:
                        print("DEBUG: Frame is empty or None")
                        continue
                except Exception as e:
                    print(f"Image Decode Error: {e}")
                    continue

                # 2. Process with MediaPipe
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                results = face_mesh.process(rgb_frame)

                # 3. ADVANCED ANALYSIS
                risk_level = "LOW"
                status_msg = "Candidate Present"
                
                # Check for multiple people
                num_faces = 0
                if results.multi_face_landmarks:
                    num_faces = len(results.multi_face_landmarks)

                if num_faces == 0:
                    risk_level = "HIGH"
                    status_msg = "CANDIDATE MISSING"
                elif num_faces > 1:
                    risk_level = "HIGH"
                    status_msg = "MULTIPLE FACES DETECTED"
                else:
                    # Single face logic: Head Turn Detection
                    landmarks = results.multi_face_landmarks[0]
                    nose = landmarks.landmark[1]
                    l_eye = landmarks.landmark[33]
                    r_eye = landmarks.landmark[263]

                    eye_center = (l_eye.x + r_eye.x) / 2
                    # Threshold 0.05 is usually good for side-glances
                    if abs(nose.x - eye_center) > 0.05:
                        risk_level = "HIGH"
                        status_msg = "LOOKING AWAY"

                # 4. SEND RESULTS
                await manager.broadcast({
                    "value": status_msg, 
                    "risk": risk_level,
                    "faces": num_faces
                })

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"Global Loop Error: {e}")
        manager.disconnect(websocket)