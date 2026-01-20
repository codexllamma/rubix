from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

import json
import base64
import traceback

import cv2
import numpy as np
import mediapipe as mp
from scipy.spatial import distance as dist
from typing import Optional


# ---------------------------------------------------------
# ⚙️ App Setup
# ---------------------------------------------------------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # hackathon mode
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------
# 🧠 AI Logic
# ---------------------------------------------------------
mp_face_mesh = mp.solutions.face_mesh

LEFT_EYE = [33, 160, 158, 133, 153, 144]
RIGHT_EYE = [362, 385, 387, 263, 373, 380]

EAR_THRESHOLD = 0.25
MOUTH_DIST_THRESHOLD = 5
GAZE_THRESHOLD = 0.05


class ProctorAI:
    def __init__(self):
        self.face_mesh = mp_face_mesh.FaceMesh(
            static_image_mode=False,
            max_num_faces=2,
            refine_landmarks=True,
        )
        self.sessions = {}

    def _eye_aspect_ratio(self, landmarks, indices, w, h):
        pts = [(landmarks[i].x * w, landmarks[i].y * h) for i in indices]
        A = dist.euclidean(pts[1], pts[5])
        B = dist.euclidean(pts[2], pts[4])
        C = dist.euclidean(pts[0], pts[3])
        return (A + B) / (2.0 * C)

    def analyze_frame(self, client_id: str, frame):
        if client_id not in self.sessions:
            self.sessions[client_id] = {
                "closed_frames": 0,
                "mouth_frames": 0,
                "blink_count": 0,
            }

        session = self.sessions[client_id]
        h, w, _ = frame.shape
        results = self.face_mesh.process(frame)

        risk_level, status_msg = "LOW", "Candidate Present"

        if not results.multi_face_landmarks:
            return "HIGH", "CANDIDATE MISSING"

        if len(results.multi_face_landmarks) > 1:
            return "HIGH", "MULTIPLE FACES DETECTED"

        landmarks = results.multi_face_landmarks[0].landmark

        # Gaze
        eye_center = (landmarks[33].x + landmarks[263].x) / 2
        if abs(landmarks[1].x - eye_center) > GAZE_THRESHOLD:
            risk_level, status_msg = "HIGH", "LOOKING AWAY"

        # Mouth
        top = (landmarks[13].x * w, landmarks[13].y * h)
        bottom = (landmarks[14].x * w, landmarks[14].y * h)

        if dist.euclidean(top, bottom) > MOUTH_DIST_THRESHOLD:
            session["mouth_frames"] += 1
        else:
            session["mouth_frames"] = 0

        if session["mouth_frames"] > 5:
            risk_level, status_msg = "HIGH", "TALKING DETECTED"

        # Blink (Liveness)
        ear_avg = (
            self._eye_aspect_ratio(landmarks, LEFT_EYE, w, h)
            + self._eye_aspect_ratio(landmarks, RIGHT_EYE, w, h)
        ) / 2.0

        if ear_avg < EAR_THRESHOLD:
            session["closed_frames"] += 1
        else:
            if 0 < session["closed_frames"] <= 3:
                session["blink_count"] += 1
            session["closed_frames"] = 0

        return risk_level, status_msg


ai_engine = ProctorAI()


# ---------------------------------------------------------
# 📡 Connection Manager
# ---------------------------------------------------------
class ConnectionManager:
    def __init__(self):
        self.active_students: dict[str, WebSocket] = {}
        self.proctor: Optional[WebSocket] = None

    async def connect(self, websocket: WebSocket, client_id: str):
        # ✅ DO NOT accept here
        if client_id == "proctor":
            self.proctor = websocket
            print("👨‍🏫 Proctor Dashboard Connected")
        else:
            self.active_students[client_id] = websocket
            print(f"🎓 Student {client_id} Connected")

    def disconnect(self, client_id: str):
        if client_id == "proctor":
            self.proctor = None
        else:
            self.active_students.pop(client_id, None)

    async def send_to_target(self, target_id: str, message: dict):
        try:
            if target_id == "proctor" and self.proctor:
                await self.proctor.send_json(message)

            elif target_id in self.active_students:
                await self.active_students[target_id].send_json(message)

        except Exception as e:
            print(f"DEBUG send_to_target ERROR ({target_id}):", repr(e))


manager = ConnectionManager()


# ---------------------------------------------------------
# 🚀 WebSocket Endpoint
# ---------------------------------------------------------
@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    print(f"WS HIT ✅ {client_id}")

    try:
        # ✅ Accept ONLY here
        await websocket.accept()
        await manager.connect(websocket, client_id)
        print(f"WS CONNECTED ✅ {client_id}")

        while True:
            message = await websocket.receive()

            # Only handle real receive events
            if message.get("type") != "websocket.receive":
                continue

            # -----------------------------
            # BYTES branch (images)
            # -----------------------------
            image_bytes = message.get("bytes")
            if image_bytes is not None:
                try:
                    nparr = np.frombuffer(image_bytes, np.uint8)
                    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

                    if frame is None:
                        continue

                    risk_level, status_msg = ai_engine.analyze_frame(client_id, frame)

                    if manager.proctor:
                        await manager.send_to_target(
                            "proctor",
                            {
                                "student_id": client_id,
                                "value": status_msg,
                                "risk": risk_level,
                                "snapshot": base64.b64encode(image_bytes).decode("utf-8")
                                if risk_level == "HIGH"
                                else None,
                            },
                        )

                except Exception as e:
                    print(f"DEBUG AI ERROR ({client_id}):", repr(e))
                    traceback.print_exc()

                continue

            # -----------------------------
            # TEXT branch (signals)
            # -----------------------------
            text_data = message.get("text")
            if text_data is not None:
                try:
                    data = json.loads(text_data)
                except Exception as e:
                    print(f"DEBUG SIGNAL JSON ERROR ({client_id}):", repr(e))
                    continue

                if data.get("type") == "signal":
                    target_id = data.get("target_id")
                    if not target_id:
                        print(f"DEBUG: Missing target_id in signal from {client_id}")
                        continue

                    data["sender_id"] = client_id
                    print(f"DEBUG: Routing signal {client_id} -> {target_id}")

                    try:
                        await manager.send_to_target(target_id, data)
                    except Exception as e:
                        print(f"DEBUG SIGNAL ROUTE ERROR ({client_id}):", repr(e))

                continue

    except WebSocketDisconnect:
        print(f"WS DISCONNECT ❌ {client_id}")

    except Exception as e:
        print(f"WS CRASH ❌ {client_id}:", repr(e))
        traceback.print_exc()

    finally:
        manager.disconnect(client_id)


# ---------------------------------------------------------
# ✅ Test WebSocket Endpoint
# ---------------------------------------------------------
@app.websocket("/test")
async def test_websocket(websocket: WebSocket):
    await websocket.accept()
    await websocket.send_text("Hello")
    await websocket.close()
