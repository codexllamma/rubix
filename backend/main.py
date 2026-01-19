from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json, base64, cv2, io
import numpy as np
import mediapipe as mp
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

# AI Setup
mp_face_mesh = mp.solutions.face_mesh
face_mesh = mp_face_mesh.FaceMesh(static_image_mode=False, max_num_faces=2, refine_landmarks=True)

class ConnectionManager:
    def __init__(self):
        self.active_students: dict[str, WebSocket] = {}
        self.proctor: WebSocket = None

    async def connect(self, websocket: WebSocket, client_id: str):
        await websocket.accept()
        if client_id == "proctor":
            self.proctor = websocket
            print("👨‍🏫 Proctor Connected")
        else:
            self.active_students[client_id] = websocket
            print(f"🎓 Student {client_id} Connected")

    def disconnect(self, client_id: str):
        if client_id == "proctor":
            self.proctor = None
        else:
            self.active_students.pop(client_id, None)

    async def send_to_proctor(self, message: dict):
        if self.proctor:
            try:
                await self.proctor.send_json(message)
            except:
                self.proctor = None

manager = ConnectionManager()

@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    await manager.connect(websocket, client_id)
    try:
        while True:
            # 1. Use generic receive to handle Bytes or Text
            message = await websocket.receive()
            
            # 2. Handle Student Binary Frames
            if "bytes" in message:
                image_bytes = message["bytes"]
                pil_image = Image.open(io.BytesIO(image_bytes))
                frame = np.array(pil_image)
                if frame.shape[2] == 4: frame = cv2.cvtColor(frame, cv2.COLOR_RGBA2RGB)

                # AI Analysis
                results = face_mesh.process(frame)
                risk_level, status_msg = "LOW", "Candidate Present"
                
                if results.multi_face_landmarks:
                    if len(results.multi_face_landmarks) > 1:
                        risk_level, status_msg = "HIGH", "MULTIPLE FACES"
                    else:
                        pts = results.multi_face_landmarks[0].landmark
                        eye_center = (pts[33].x + pts[263].x) / 2
                        # Head Turn
                        if abs(pts[1].x - eye_center) > 0.05:
                            risk_level, status_msg = "HIGH", "LOOKING AWAY"
                        # Talking
                        A = dist.euclidean((pts[13].x, pts[13].y), (pts[14].x, pts[14].y))
                        B = dist.euclidean((pts[78].x, pts[78].y), (pts[308].x, pts[308].y))
                        if (A / B if B != 0 else 0) > 0.5:
                            risk_level, status_msg = "HIGH", "TALKING DETECTED"
                else:
                    risk_level, status_msg = "HIGH", "CANDIDATE MISSING"

                # Forward to Proctor
                await manager.send_to_proctor({
                    "student_id": client_id,
                    "value": status_msg,
                    "risk": risk_level,
                    "snapshot": base64.b64encode(image_bytes).decode('utf-8') if risk_level == "HIGH" else None
                })

    except WebSocketDisconnect:
        manager.disconnect(client_id)
    except Exception as e:
        print(f"Loop Error: {e}")
        manager.disconnect(client_id)