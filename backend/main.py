from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

import json
import base64
import math
import traceback
import asyncio
import time
import cv2
import numpy as np
import mediapipe as mp

from scipy.spatial import distance as dist
from typing import Optional
from concurrent.futures import ThreadPoolExecutor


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
# Configuration
# ---------------------------------------------------------
AI_WIDTH = 480  # lower res = faster
AUDIO_THRESHOLD = 0.015
MOUTH_THRESHOLD = 0.02
SMOOTHING_ALPHA = 0.15

SENSITIVITY_SCALE_YAW = 0.32
SENSITIVITY_SCALE_PITCH = 0.3

executor = ThreadPoolExecutor(max_workers=4)


# ---------------------------------------------------------
# 🧠 MediaPipe Setup
# ---------------------------------------------------------
mp_face_mesh = mp.solutions.face_mesh

face_mesh = mp_face_mesh.FaceMesh(
    static_image_mode=False,
    max_num_faces=2,
    refine_landmarks=True,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5,
)


# ---------------------------------------------------------
# Helper Classes
# ---------------------------------------------------------
class StudentState:
    def __init__(self):
        self.smoothed_yaw = 0.0
        self.smoothed_pitch = 0.0
        self.baseline_yaw = 0.0
        self.baseline_pitch = 0.0
        self.baseline_set = False
        self.audio_level = 0.0
        self.gaze_state = "ON"


class ConnectionManager:
    def __init__(self):
        self.active_students: dict[str, WebSocket] = {}
        self.student_states: dict[str, StudentState] = {}
        self.proctor: Optional[WebSocket] = None

    async def connect(self, websocket: WebSocket, client_id: str):
        # ✅ DO NOT accept here
        if client_id == "proctor":
            self.proctor = websocket
            print("👨‍🏫 Proctor Dashboard Connected ✅")
        else:
            self.active_students[client_id] = websocket
            self.student_states[client_id] = StudentState()
            print(f"🎓 Student {client_id} Connected ✅")

    def disconnect(self, client_id: str):
        if client_id == "proctor":
            self.proctor = None
            print("👨‍🏫 Proctor Disconnected ❌")
        else:
            self.active_students.pop(client_id, None)
            self.student_states.pop(client_id, None)
            print(f"🎓 Student {client_id} Disconnected ❌")

    def get_state(self, client_id: str) -> Optional[StudentState]:
        return self.student_states.get(client_id)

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
# Head Pose Estimation
# ---------------------------------------------------------
def estimate_head_pose(landmarks, w, h):
    try:
        model_points = np.array(
            [
                (0, 0, 0),
                (0, -330, -65),
                (-225, 170, -135),
                (225, 170, -135),
                (-150, -150, -125),
                (150, -150, -125),
            ],
            dtype=np.float64,
        )

        image_points = np.array(
            [
                (landmarks[1].x * w, landmarks[1].y * h),
                (landmarks[152].x * w, landmarks[152].y * h),
                (landmarks[33].x * w, landmarks[33].y * h),
                (landmarks[263].x * w, landmarks[263].y * h),
                (landmarks[61].x * w, landmarks[61].y * h),
                (landmarks[291].x * w, landmarks[291].y * h),
            ],
            dtype=np.float64,
        )

        focal_length = w
        center = (w / 2, h / 2)

        camera_matrix = np.array(
            [
                [focal_length, 0, center[0]],
                [0, focal_length, center[1]],
                [0, 0, 1],
            ],
            dtype=np.float64,
        )

        success, rvec, _ = cv2.solvePnP(
            model_points,
            image_points,
            camera_matrix,
            np.zeros((4, 1)),
            flags=cv2.SOLVEPNP_ITERATIVE,
        )
        if not success:
            return 0.0, 0.0, 0.0

        rmat, _ = cv2.Rodrigues(rvec)
        sy = math.sqrt(rmat[0, 0] ** 2 + rmat[1, 0] ** 2)

        pitch = -math.degrees(math.atan2(rmat[2, 1], rmat[2, 2]))
        yaw = math.degrees(math.atan2(-rmat[2, 0], sy))
        roll = math.degrees(math.atan2(rmat[1, 0], rmat[0, 0]))

        return yaw, pitch, roll

    except Exception:
        return 0.0, 0.0, 0.0


# ---------------------------------------------------------
# Heavy AI Processing Function (Thread Safe)
# ---------------------------------------------------------
def process_frame_sync(frame_bytes: bytes, state: StudentState):
    try:
        nparr = np.frombuffer(frame_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if frame is None:
            return None

        # Resize for speed
        h, w = frame.shape[:2]
        aspect_ratio = w / h
        new_w = AI_WIDTH
        new_h = int(new_w / aspect_ratio)
        small_frame = cv2.resize(frame, (new_w, new_h))

        # MediaPipe inference
        results = face_mesh.process(cv2.cvtColor(small_frame, cv2.COLOR_BGR2RGB))

        status_data = {"risk": "LOW", "msg": "Candidate Present", "snapshot": None}

        if not results.multi_face_landmarks:
            status_data["risk"] = "HIGH"
            status_data["msg"] = "CANDIDATE MISSING"

        elif len(results.multi_face_landmarks) > 1:
            status_data["risk"] = "HIGH"
            status_data["msg"] = "MULTIPLE FACES"

        else:
            landmarks = results.multi_face_landmarks[0].landmark

            yaw_raw, pitch_raw, _ = estimate_head_pose(landmarks, new_w, new_h)

            yaw_scaled = yaw_raw * SENSITIVITY_SCALE_YAW
            pitch_scaled = pitch_raw * SENSITIVITY_SCALE_PITCH

            # EMA smoothing
            state.smoothed_yaw = (SMOOTHING_ALPHA * state.smoothed_yaw) + (
                (1 - SMOOTHING_ALPHA) * yaw_scaled
            )
            state.smoothed_pitch = (SMOOTHING_ALPHA * state.smoothed_pitch) + (
                (1 - SMOOTHING_ALPHA) * pitch_scaled
            )

            # Calibration
            if not state.baseline_set and abs(state.smoothed_yaw) > 0.1:
                state.baseline_yaw = state.smoothed_yaw
                state.baseline_pitch = state.smoothed_pitch
                state.baseline_set = True
                state.gaze_state = "ON"

            dyaw = state.smoothed_yaw - state.baseline_yaw
            dpitch = state.smoothed_pitch - state.baseline_pitch

            limit = 18.0  # hysteresis

            if state.gaze_state == "ON":
                if abs(dyaw) > limit or abs(dpitch) > limit:
                    state.gaze_state = "OFF"
            else:
                if abs(dyaw) < limit and abs(dpitch) < limit:
                    state.gaze_state = "ON"

            if state.gaze_state == "OFF":
                status_data["risk"] = "HIGH"
                status_data["msg"] = "LOOKING AWAY"

            # Mouth logic (cheap)
            upper = landmarks[13]
            lower = landmarks[14]
            mouth_dist = math.hypot(upper.x - lower.x, upper.y - lower.y)

            if state.audio_level > AUDIO_THRESHOLD and mouth_dist > MOUTH_THRESHOLD:
                status_data["risk"] = "HIGH"
                status_data["msg"] = "TALKING DETECTED"

        if status_data["risk"] == "HIGH":
            _, buffer = cv2.imencode(".jpg", small_frame)
            status_data["snapshot"] = base64.b64encode(buffer).decode("utf-8")

        return status_data

    except Exception as e:
        print("AI Thread Error:", repr(e))
        return None


# ---------------------------------------------------------
# 🚀 WebSocket Endpoint
# ---------------------------------------------------------
@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    await websocket.accept()
    await manager.connect(websocket, client_id)

    print(f"✅ WS CONNECTED: client_id={client_id}")
    print(f"   manager.proctor exists? {bool(manager.proctor)}")

    try:
        while True:
            message = await websocket.receive()

            print(f"\n📩 RECV: client_id={client_id} keys={list(message.keys())} type={message.get('type')}")

            if message.get("type") != "websocket.receive":
                continue

            # -----------------------------
            # TEXT: signaling + audio-level
            # -----------------------------
            text_data = message.get("text")
            if text_data is not None:
                print(f"📝 TEXT from {client_id}: {text_data[:200]}")

                try:
                    data = json.loads(text_data)
                except Exception as e:
                    print("❌ JSON parse failed:", repr(e))
                    continue

                # audio updates from student
                if client_id != "proctor" and "audio_level" in data:
                    print(f"🎙️ AUDIO {client_id}: level={data.get('audio_level')}")

                    state = manager.get_state(client_id)
                    if state:
                        try:
                            state.audio_level = float(data["audio_level"])
                        except:
                            pass
                    continue
                
                if client_id != "proctor" and data.get("type") == "violation":
                    print(f"🚫 VIOLATION from {client_id}: {data}")

                    # send to proctor like a HIGH RISK audit log
                    if manager.proctor:
                        await manager.send_to_target(
                            "proctor",
                            {
                                "student_id": client_id,
                                "value": data.get("message") or data.get("reason") or "VIOLATION",
                                "risk": "HIGH",
                                "snapshot": None,  # no snapshot for tab/FS events
                            },
                        )
                        print("✅ Violation log forwarded to PROCTOR")
                    else:
                        print("❌ Proctor not connected, cannot forward violation log")

                    continue
                # WebRTC signaling
                if data.get("type") == "signal":
                    target_id = data.get("target_id")
                    print(f"📡 SIGNAL from {client_id} -> target={target_id}")

                    if target_id:
                        data["sender_id"] = client_id
                        print(f"➡️ Forwarding SIGNAL to {target_id}")
                        await manager.send_to_target(target_id, data)
                        print(f"✅ SIGNAL forwarded to {target_id}")
                    continue

            # -----------------------------
            # BYTES: student frames
            # -----------------------------
            image_bytes = message.get("bytes")
            if image_bytes is not None and client_id != "proctor":
                print(f"🖼️ FRAME BYTES from {client_id}: {len(image_bytes)} bytes")

                state = manager.get_state(client_id)
                if not state:
                    print(f"❌ No state found for {client_id}")
                    continue

                loop = asyncio.get_running_loop()

                t0 = time.time()
                print(f"⚙️ Processing frame for {client_id} ...")

                # -----------------------------
# VIOLATIONS: tab switch / fullscreen exit / blur
# -----------------------------


                result = await loop.run_in_executor(
                    executor,
                    process_frame_sync,
                    image_bytes,
                    state,
                )

                dt = time.time() - t0
                print(f"✅ Processed frame for {client_id} in {dt:.3f}s | result={bool(result)}")

                  
                if result:
                    if not manager.proctor:
                        print("❌ Proctor is NOT connected, cannot send logs")
                    else:
                        print(
                            f"🚨 RESULT for {client_id}: msg={result.get('msg')} risk={result.get('risk')} snapshot_len={len(result.get('snapshot') or '')}"
                        )
                        print("📤 Sending result to PROCTOR")

                        await manager.send_to_target(
                            "proctor",
                            {
                                "student_id": client_id,
                                "value": result["msg"],
                                "risk": result["risk"],
                                "snapshot": result["snapshot"],
                            },
                        )

                        print("✅ Log sent to proctor")

    except WebSocketDisconnect:
        print(f"🔴 WS DISCONNECT: client_id={client_id}")
    except Exception as e:
        print("WS ERROR:", repr(e))
        traceback.print_exc()
    finally:
        print(f"🧹 Cleanup disconnect: client_id={client_id}")
        manager.disconnect(client_id)

# ---------------------------------------------------------
# ✅ Test WebSocket Endpoint
# ---------------------------------------------------------
@app.websocket("/test")
async def test_websocket(websocket: WebSocket):
    await websocket.accept()
    await websocket.send_text("Hello")
    await websocket.close()
