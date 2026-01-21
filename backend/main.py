from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
import json
import base64
import math
import traceback
import asyncio
import time
import cv2
import numpy as np
import mediapipe as mp
import logging
from concurrent.futures import ThreadPoolExecutor
from typing import Optional
import threading
import sounddevice as sd  # Added audio library

# ---------------------------------------------------------
# ⚙️ Logging & App Setup
# ---------------------------------------------------------
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("AI_Processor")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------
# 🔧 Configuration
# ---------------------------------------------------------
AI_WIDTH = 480  # Reduced width for faster MediaPipe processing
AUDIO_THRESHOLD = 0.015
MOUTH_THRESHOLD = 0.02
SMOOTHING_ALPHA = 0.15

SENSITIVITY_SCALE_YAW = 0.32
SENSITIVITY_SCALE_PITCH = 0.3

# YOLO Config
YOLO_INTERVAL = 3  # Run YOLO every 3 frames to save CPU
executor = ThreadPoolExecutor(max_workers=4)

# ---------------------------------------------------------
# 🎤 Audio Input Setup (From bl.py)
# ---------------------------------------------------------
voice_active = False

def audio_callback(indata, frames, time_info, status):
    global voice_active
    volume = np.linalg.norm(indata)
    voice_active = volume > AUDIO_THRESHOLD

def start_audio_stream():
    # Attempt to start audio stream (may fail if no microphone on server)
    try:
        with sd.InputStream(callback=audio_callback, blocksize=2048):
            while True:
                time.sleep(0.01)
    except Exception as e:
        logger.error(f"❌ Audio Stream Failed: {e}")

# Start audio thread immediately
threading.Thread(target=start_audio_stream, daemon=True).start()
logger.info("🎤 Audio Thread Started")

# ---------------------------------------------------------
# 🤖 Models Setup
# ---------------------------------------------------------
# 1. YOLO (Phone Detection)
try:
    yolo_model = YOLO("yolov8s.pt")  
    yolo_model.fuse()
    yolo_model.conf = 0.25
    yolo_model.iou = 0.45
    logger.info("✅ YOLO model loaded successfully.")
except Exception as e:
    logger.error(f"❌ Failed to load YOLO model: {e}")
    yolo_model = None

# 2. MediaPipe (Face Mesh)
mp_face_mesh = mp.solutions.face_mesh
face_mesh = mp_face_mesh.FaceMesh(
    static_image_mode=False,
    max_num_faces=2,
    refine_landmarks=True,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5,
)

# ---------------------------------------------------------
# 📦 Helper Classes
# ---------------------------------------------------------
class StudentState:
    def __init__(self):
        # Head Pose & Gaze State
        self.smoothed_yaw = 0.0
        self.smoothed_pitch = 0.0
        self.baseline_yaw = 0.0
        self.baseline_pitch = 0.0
        self.baseline_set = False
        self.gaze_state = "ON"
        
        # Audio & YOLO State
        self.audio_level = 0.0
        self.frame_count = 0 

class ConnectionManager:
    def __init__(self):
        self.active_students: dict[str, WebSocket] = {}
        self.student_states: dict[str, StudentState] = {}
        self.proctor: Optional[WebSocket] = None

    async def connect(self, websocket: WebSocket, client_id: str):
        if client_id == "proctor":
            self.proctor = websocket
            logger.info("👨‍🏫 Proctor Dashboard Connected ✅")
        else:
            self.active_students[client_id] = websocket
            self.student_states[client_id] = StudentState()
            logger.info(f"🎓 Student {client_id} Connected ✅")

    def disconnect(self, client_id: str):
        if client_id == "proctor":
            self.proctor = None
            logger.info("👨‍🏫 Proctor Disconnected ❌")
        else:
            self.active_students.pop(client_id, None)
            self.student_states.pop(client_id, None)
            logger.info(f"🎓 Student {client_id} Disconnected ❌")

    def get_state(self, client_id: str) -> Optional[StudentState]:
        return self.student_states.get(client_id)

    async def send_to_target(self, target_id: str, message: dict):
        try:
            if target_id == "proctor" and self.proctor:
                await self.proctor.send_json(message)
            elif target_id in self.active_students:
                await self.active_students[target_id].send_json(message)
        except Exception as e:
            logger.error(f"DEBUG send_to_target ERROR ({target_id}): {repr(e)}")

manager = ConnectionManager()

# ---------------------------------------------------------
# 📐 Math: Head Pose Estimation
# ---------------------------------------------------------
def estimate_head_pose(landmarks, w, h):
    try:
        model_points = np.array([
            (0, 0, 0),             # Nose tip
            (0, -330, -65),        # Chin
            (-225, 170, -135),     # Left eye left corner
            (225, 170, -135),      # Right eye right corner
            (-150, -150, -125),    # Left Mouth corner
            (150, -150, -125)      # Right mouth corner
        ], dtype=np.float64)

        image_points = np.array([
            (landmarks[1].x * w, landmarks[1].y * h),
            (landmarks[152].x * w, landmarks[152].y * h),
            (landmarks[33].x * w, landmarks[33].y * h),
            (landmarks[263].x * w, landmarks[263].y * h),
            (landmarks[61].x * w, landmarks[61].y * h),
            (landmarks[291].x * w, landmarks[291].y * h)
        ], dtype=np.float64)

        focal_length = w
        center = (w / 2, h / 2)

        camera_matrix = np.array([
            [focal_length, 0, center[0]],
            [0, focal_length, center[1]],
            [0, 0, 1]
        ], dtype=np.float64)

        dist_coeffs = np.zeros((4, 1)) # Assuming no lens distortion
        success, rvec, _ = cv2.solvePnP(model_points, image_points, camera_matrix, dist_coeffs, flags=cv2.SOLVEPNP_ITERATIVE)
        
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
# 🧠 AI Processing Logic (The Core)
# ---------------------------------------------------------
def process_frame_sync(frame_bytes: bytes, state: StudentState):
    global voice_active  # Access global audio state
    try:
        # Decode Image
        nparr = np.frombuffer(frame_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if frame is None:
            return None

        # 1. Resize for MediaPipe (Preserve Aspect Ratio)
        h, w = frame.shape[:2]
        aspect_ratio = w / h
        new_w = AI_WIDTH
        new_h = int(new_w / aspect_ratio)
        small_frame = cv2.resize(frame, (new_w, new_h))

        # 2. Resize for YOLO (Standard 640 for speed/accuracy balance)
        # Note: We only do this if it's the right frame interval to save resources
        state.frame_count += 1
        phone_detected = False

        if yolo_model and state.frame_count % YOLO_INTERVAL == 0:
            yolo_frame = cv2.resize(frame, (640, 360)) # Resize for speed
            results = yolo_model(yolo_frame, verbose=False)
            
            if results:
                for box in results[0].boxes:
                    cls = int(box.cls[0])
                    label = yolo_model.names[cls]
                    conf = float(box.conf[0])
                    
                    if label == "cell phone" and conf > 0.5:
                        logger.info(f"📱 PHONE DETECTED ({conf:.2f}) | Frame {state.frame_count}")
                        phone_detected = True

        # 3. MediaPipe Inference
        # Convert to RGB for MediaPipe
        rgb_frame = cv2.cvtColor(small_frame, cv2.COLOR_BGR2RGB)
        results = face_mesh.process(rgb_frame)

        status_data = {"risk": "LOW", "msg": "Candidate Present", "snapshot": None}

        # ---------------- Logic Flow ----------------
        
        # Priority 1: Phone Detection (From YOLO)
        if phone_detected:
            status_data["risk"] = "HIGH"
            status_data["msg"] = "PHONE DETECTED"

        # Priority 2: Face Missing
        elif not results.multi_face_landmarks:
            status_data["risk"] = "HIGH"
            status_data["msg"] = "CANDIDATE MISSING"

        # Priority 3: Multiple Faces
        elif len(results.multi_face_landmarks) > 1:
            status_data["risk"] = "HIGH"
            status_data["msg"] = "MULTIPLE FACES"

        # Priority 4: Gaze & Mouth (Restored Logic)
        else:
            landmarks = results.multi_face_landmarks[0].landmark

            # A. Calculate Head Pose
            yaw_raw, pitch_raw, _ = estimate_head_pose(landmarks, new_w, new_h)

            yaw_scaled = yaw_raw * SENSITIVITY_SCALE_YAW
            pitch_scaled = pitch_raw * SENSITIVITY_SCALE_PITCH

            # B. EMA Smoothing
            state.smoothed_yaw = (SMOOTHING_ALPHA * state.smoothed_yaw) + ((1 - SMOOTHING_ALPHA) * yaw_scaled)
            state.smoothed_pitch = (SMOOTHING_ALPHA * state.smoothed_pitch) + ((1 - SMOOTHING_ALPHA) * pitch_scaled)

            # C. Baseline Calibration (First time setup)
            if not state.baseline_set and abs(state.smoothed_yaw) > 0.1:
                state.baseline_yaw = state.smoothed_yaw
                state.baseline_pitch = state.smoothed_pitch
                state.baseline_set = True
                state.gaze_state = "ON"

            # D. Gaze Hysteresis Logic
            dyaw = state.smoothed_yaw - state.baseline_yaw
            dpitch = state.smoothed_pitch - state.baseline_pitch
            limit = 18.0 

            if state.gaze_state == "ON":
                if abs(dyaw) > limit or abs(dpitch) > limit:
                    state.gaze_state = "OFF"
            else:
                if abs(dyaw) < limit and abs(dpitch) < limit:
                    state.gaze_state = "ON"

            if state.gaze_state == "OFF":
                status_data["risk"] = "HIGH"
                status_data["msg"] = "LOOKING AWAY"

            # E. Mouth Logic
            upper = landmarks[13]
            lower = landmarks[14]
            mouth_dist = math.hypot(upper.x - lower.x, upper.y - lower.y)

            # Check if mouth is open AND audio is detected (Client-side OR Server-side)
            is_talking = (state.audio_level > AUDIO_THRESHOLD) or voice_active
            
            if is_talking and mouth_dist > MOUTH_THRESHOLD:
                status_data["risk"] = "HIGH"
                status_data["msg"] = "TALKING DETECTED"

        # 4. Snapshot Generation (Only on HIGH risk)
        if status_data["risk"] == "HIGH":
            _, buffer = cv2.imencode(".jpg", small_frame)
            status_data["snapshot"] = base64.b64encode(buffer).decode("utf-8")

        return status_data

    except Exception as e:
        logger.error(f"AI Thread Error: {traceback.format_exc()}")
        return None

# ---------------------------------------------------------
# 🚀 WebSocket Endpoint
# ---------------------------------------------------------
@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    await websocket.accept()
    await manager.connect(websocket, client_id)

    try:
        while True:
            message = await websocket.receive()
            
            # Filter non-receive messages
            if message.get("type") != "websocket.receive":
                continue

            # -----------------------------
            # CASE A: Text Data (Signaling / Violations / Audio)
            # -----------------------------
            text_data = message.get("text")
            if text_data:
                try:
                    data = json.loads(text_data)
                except Exception:
                    continue

                # 1. Audio Updates
                if client_id != "proctor" and "audio_level" in data:
                    state = manager.get_state(client_id)
                    if state:
                        state.audio_level = float(data.get("audio_level", 0.0))
                    continue
                
                # 2. Browser Violations (Tab Switch, etc.)
                if client_id != "proctor" and data.get("type") == "violation":
                    logger.warning(f"🚫 VIOLATION from {client_id}: {data}")
                    if manager.proctor:
                        await manager.send_to_target(
                            "proctor",
                            {
                                "student_id": client_id,
                                "value": data.get("message") or data.get("reason") or "VIOLATION",
                                "risk": "HIGH",
                                "snapshot": None,
                            },
                        )
                    continue

                # 3. WebRTC Signaling
                if data.get("type") == "signal":
                    target_id = data.get("target_id")
                    if target_id:
                        data["sender_id"] = client_id
                        await manager.send_to_target(target_id, data)
                    continue

            # -----------------------------
            # CASE B: Binary Data (Video Frames)
            # -----------------------------
            image_bytes = message.get("bytes")
            if image_bytes and client_id != "proctor":
                state = manager.get_state(client_id)
                if not state: 
                    continue

                loop = asyncio.get_running_loop()
                
                # Offload heavy AI to thread pool
                result = await loop.run_in_executor(
                    executor,
                    process_frame_sync,
                    image_bytes,
                    state,
                )

                if result:
                    # Log to console
                    if result["risk"] == "HIGH":
                        logger.warning(f"🚨 {client_id}: {result['msg']}")
                    
                    # Send to Proctor
                    if manager.proctor:
                        await manager.send_to_target(
                            "proctor",
                            {
                                "student_id": client_id,
                                "value": result["msg"],
                                "risk": result["risk"],
                                "snapshot": result["snapshot"],
                            },
                        )

    except WebSocketDisconnect:
        logger.info(f"🔴 WS DISCONNECT: client_id={client_id}")
    except Exception as e:
        logger.error(f"WS ERROR: {traceback.format_exc()}")
    finally:
        manager.disconnect(client_id)