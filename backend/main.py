from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json
import base64
import cv2
import numpy as np
import mediapipe as mp
import io
from PIL import Image
from scipy.spatial import distance as dist

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 1. HELPER FUNCTIONS FOR GEOMETRY ---
def calculate_mar(landmarks):
    # MediaPipe Mouth Indices (Upper and Lower lips)
    # Upper Inner: 13, Lower Inner: 14
    # Left Corner: 78, Right Corner: 308
    
    # Vertical distance
    A = dist.euclidean(landmarks[13], landmarks[14])
    # Horizontal distance
    B = dist.euclidean(landmarks[78], landmarks[308])
    
    if B == 0: return 0
    return A / B

# --- 2. CONNECTION MANAGER ---
class ConnectionManager:
    def __init__(self):
        self.active_connections: set[WebSocket] = set()

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.add(websocket)
        print(f"✅ New connection. Current pool: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.discard(websocket)
        print(f"❌ Disconnect. Current pool: {len(self.active_connections)}")

    async def broadcast(self, message: dict):
        for connection in list(self.active_connections):
            try:
                await connection.send_json(message)
            except Exception:
                self.active_connections.discard(connection)

manager = ConnectionManager()

# --- 3. MEDIAPIPE SETUP ---
mp_face_mesh = mp.solutions.face_mesh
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
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if 'image' in message:
                try:
                    # PIL DECODING (Stable)
                    encoded_data = message['image'].split(',')[1]
                    image_bytes = base64.b64decode(encoded_data)
                    pil_image = Image.open(io.BytesIO(image_bytes))
                    rgb_frame = np.array(pil_image)
                    
                    if rgb_frame.shape[2] == 4:
                        rgb_frame = cv2.cvtColor(rgb_frame, cv2.COLOR_RGBA2RGB)

                except Exception as e:
                    print(f"🚨 Decode Error: {e}")
                    continue

                # PROCESS FRAME
                results = face_mesh.process(rgb_frame)

                # ANALYSIS LOGIC
                risk_level = "LOW"
                status_msg = "Candidate Present"
                num_faces = 0
                
                if results.multi_face_landmarks:
                    num_faces = len(results.multi_face_landmarks)
                    
                    if num_faces > 1:
                        risk_level = "HIGH"
                        status_msg = "MULTIPLE FACES DETECTED"
                    else:
                        # Get landmarks for the single face
                        mesh_points = results.multi_face_landmarks[0].landmark
                        
                        # Convert specific landmarks to (x, y) tuples for calculation
                        # We need pixel coordinates? No, euclidean dist works on relative (0-1) too for ratios!
                        def to_tuple(idx):
                            return (mesh_points[idx].x, mesh_points[idx].y)

                        # 1. Head Turn Check
                        nose = mesh_points[1]
                        l_eye = mesh_points[33]
                        r_eye = mesh_points[263]
                        eye_center = (l_eye.x + r_eye.x) / 2
                        
                        if abs(nose.x - eye_center) > 0.05:
                            risk_level = "HIGH"
                            status_msg = "LOOKING AWAY"
                        
                        # 2. Talking Check (Mouth Aspect Ratio)
                        # We pass the full landmark list to our helper, but we need to convert points first?
                        # Actually, let's just do it inline for speed to avoid re-mapping everything
                        
                        # Upper lip (13) to Lower lip (14)
                        A = dist.euclidean((mesh_points[13].x, mesh_points[13].y), (mesh_points[14].x, mesh_points[14].y))
                        # Left corner (78) to Right corner (308)
                        B = dist.euclidean((mesh_points[78].x, mesh_points[78].y), (mesh_points[308].x, mesh_points[308].y))
                        
                        mar = A / B if B != 0 else 0
                        
                        # Threshold: > 0.4 usually means mouth is open/talking
                        if mar > 0.5: 
                            risk_level = "HIGH"
                            status_msg = "TALKING DETECTED"

                else:
                    risk_level = "HIGH"
                    status_msg = "CANDIDATE MISSING"

                # BROADCAST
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