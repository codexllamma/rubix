import cv2
import mediapipe as mp
import numpy as np
from scipy.spatial import distance as dist
from datetime import datetime
import threading
import sounddevice as sd
from ultralytics import YOLO
import math
import time

# ---------------------------
# Audio + Mouth Sync (NEW)
# ---------------------------
AUDIO_THRESHOLD = 0.015
MOUTH_THRESHOLD = 0.02
CALIBRATION_FRAMES = 40
calibration_count = 0

voice_active = False
mouth_open = False
lip_sync_flag = False

def audio_callback(indata, frames, time_info, status):
    global voice_active
    volume = np.linalg.norm(indata)
    voice_active = volume > AUDIO_THRESHOLD

def start_audio_stream():
    with sd.InputStream(callback=audio_callback, blocksize=2048):
        while True:
            time.sleep(0.01)

threading.Thread(target=start_audio_stream, daemon=True).start()

# ---------------------------
# MediaPipe Setup
# ---------------------------
mp_face_mesh = mp.solutions.face_mesh
mp_drawing = mp.solutions.drawing_utils
mp_drawing_styles = mp.solutions.drawing_styles
# ---------------------------
# YOLO Object Detection (NEW)
# ---------------------------
yolo_model = YOLO("yolov8s.pt")  # auto-downloads
yolo_model.fuse()
yolo_model.conf = 0.25   # default 0.25 (lower = more detections)
yolo_model.iou = 0.45

YOLO_INTERVAL = 1  # run every N frames for speed
frame_count = 0
phone_detected = False

# ---------------------------
# Sensitivity control
# ---------------------------
SMOOTHING_ALPHA = 0.15
SENSITIVITY_SCALE_YAW = 0.3
SENSITIVITY_SCALE_PITCH = 0.3

ON_LIMIT = 18.0
OFF_LIMIT = 18.0

smoothed_yaw = 0.0
smoothed_pitch = 0.0
smoothed_roll = 0.0

def smooth_value(prev, new, alpha):
    return alpha * prev + (1 - alpha) * new

# ---------------------------
# Baseline gaze calibration
# ---------------------------
BASELINE_SET = False
BASELINE_YAW = -15
BASELINE_PITCH = -170

# ---------------------------
# Helpers
# ---------------------------
LEFT_EYE = [33, 160, 158, 133, 153, 144]
RIGHT_EYE = [362, 385, 387, 263, 373, 380]

def draw_eye_points(frame, landmarks, eye_indices, w, h, color=(0, 255, 255)):
    points = []
    for i in eye_indices:
        x = int(landmarks[i].x * w)
        y = int(landmarks[i].y * h)
        points.append((x, y))
        cv2.circle(frame, (x, y), 2, color, -1)
    cv2.polylines(frame, [np.array(points, dtype=np.int32)], True, color, 1)

# ---------------------------
# Head pose estimation
# ---------------------------
def estimate_head_pose(landmarks, w, h):
    try:
        image_points = np.array([
            (landmarks[1].x * w, landmarks[1].y * h),
            (landmarks[152].x * w, landmarks[152].y * h),
            (landmarks[33].x * w, landmarks[33].y * h),
            (landmarks[263].x * w, landmarks[263].y * h),
            (landmarks[61].x * w, landmarks[61].y * h),
            (landmarks[291].x * w, landmarks[291].y * h)
        ], dtype=np.float64)

        model_points = np.array([
            (0, 0, 0), (0, -330, -65),
            (-225, 170, -135), (225, 170, -135),
            (-150, -150, -125), (150, -150, -125)
        ], dtype=np.float64)

        focal_length = w
        center = (w/2, h/2)
        camera_matrix = np.array([
            [focal_length, 0, center[0]],
            [0, focal_length, center[1]],
            [0, 0, 1]
        ], dtype=np.float64)

        success, rvec, _ = cv2.solvePnP(
            model_points, image_points, camera_matrix,
            np.zeros((4,1)), flags=cv2.SOLVEPNP_ITERATIVE)

        if not success:
            return 0,0,0

        rmat,_ = cv2.Rodrigues(rvec)
        sy = math.sqrt(rmat[0,0]**2 + rmat[1,0]**2)

        pitch = -math.degrees(math.atan2(rmat[2,1], rmat[2,2]))
        yaw   =  math.degrees(math.atan2(-rmat[2,0], sy))
        roll  =  math.degrees(math.atan2(rmat[1,0], rmat[0,0]))

        return yaw,pitch,roll
    except:
        return 0,0,0

# ---------------------------
# Camera
# ---------------------------
cap = cv2.VideoCapture(0)
face_mesh = mp_face_mesh.FaceMesh(refine_landmarks=True, max_num_faces=2)

prev_face_count = 0
face_log_file = "multi_face_log.txt"

gaze_status = "CALIBRATING..."
gaze_state = "ON"

while True:
    ret, frame = cap.read()
    color = (255, 255, 255)
    if not ret:
        break
    frame_count += 1

    if frame_count % YOLO_INTERVAL == 0:
        phone_detected = False

        small_frame = cv2.resize(frame, (640, 360))
        results = yolo_model(small_frame, verbose=False)

        for box in results[0].boxes:
            cls = int(box.cls[0])
            label = yolo_model.names[cls]
            conf = float(box.conf[0])

            if label == "cell phone" and conf > 0.4:
                phone_detected = True

                x1, y1, x2, y2 = map(int, box.xyxy[0])

                # scale back to original size
                scale_x = frame.shape[1] / 640
                scale_y = frame.shape[0] / 360

                x1 = int(x1 * scale_x)
                x2 = int(x2 * scale_x)
                y1 = int(y1 * scale_y)
                y2 = int(y2 * scale_y)

                cv2.rectangle(frame, (x1,y1), (x2,y2), (0,0,255), 2)
                cv2.putText(frame, "PHONE", (x1, y1-10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0,0,255), 2)

    h, w = frame.shape[:2]
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    result = face_mesh.process(rgb)

    current_face_count = 0
    mouth_open = False

    if result.multi_face_landmarks:
        current_face_count = len(result.multi_face_landmarks)

        for face in result.multi_face_landmarks:
            landmarks = face.landmark

            # -------- Mouth detection (NEW) --------
            upper = landmarks[13]
            lower = landmarks[14]

            mouth_dist = np.linalg.norm(
                np.array([upper.x, upper.y]) -
                np.array([lower.x, lower.y])
            )

            mouth_open = mouth_dist > MOUTH_THRESHOLD

            # draw mouth points
            for idx in [13, 14]:
                x = int(landmarks[idx].x * w)
                y = int(landmarks[idx].y * h)
                cv2.circle(frame, (x, y), 3, (255, 0, 255), -1)

            yaw_raw, pitch_raw, roll_raw = estimate_head_pose(landmarks, w, h)

            yaw_raw *= SENSITIVITY_SCALE_YAW
            pitch_raw *= SENSITIVITY_SCALE_PITCH

            smoothed_yaw = smooth_value(smoothed_yaw, yaw_raw, SMOOTHING_ALPHA)
            smoothed_pitch = smooth_value(smoothed_pitch, pitch_raw, SMOOTHING_ALPHA)
            smoothed_roll = smooth_value(smoothed_roll, roll_raw, SMOOTHING_ALPHA)

            if not BASELINE_SET:
                calibration_count += 1
                gaze_status = "CALIBRATING... sit normally"

                if calibration_count > CALIBRATION_FRAMES:
                    print("Calibrating")
                    BASELINE_YAW = smoothed_yaw
                    BASELINE_PITCH = smoothed_pitch
                    BASELINE_SET = True
                    gaze_status = "CALIBRATED"


            dyaw = smoothed_yaw - BASELINE_YAW
            dpitch = smoothed_pitch - BASELINE_PITCH

            if gaze_state == "ON":
                if abs(dyaw) > OFF_LIMIT or (dpitch < -24 or dpitch > 18):
                    gaze_state = "OFF"
            else:
                if abs(dyaw) < ON_LIMIT and abs(dpitch) < ON_LIMIT:
                    gaze_state = "ON"

            if gaze_state == "ON":
                gaze_status = "GAZE ON SCREEN"
                color = (0, 255, 0)
            else:
                gaze_status = "GAZE OFF SCREEN"
                color = (0, 0, 255)

            draw_eye_points(frame, landmarks, LEFT_EYE, w, h)
            draw_eye_points(frame, landmarks, RIGHT_EYE, w, h)

            mp_drawing.draw_landmarks(
                image=frame,
                landmark_list=face,
                connections=mp_face_mesh.FACEMESH_TESSELATION,
                landmark_drawing_spec=None,
                connection_drawing_spec=mp_drawing_styles.get_default_face_mesh_tesselation_style()
            )


    # -------- Lip Sync Logic (NEW) --------
    lip_sync_valid = voice_active and mouth_open
    lip_sync_flag = not lip_sync_valid
    lip_status = "NOT SPEAKING"

    if voice_active and mouth_open:
        lip_status = "SPEAKING (FLAG)"
        lip_color = (0, 255, 0)


    # -------- UI --------
    if phone_detected:
        cv2.putText(frame, "PHONE DETECTED",
                (30, 160),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0,0,255), 2)

    if current_face_count > 1:
        cv2.putText(frame, "MULTIPLE FACES DETECTED",
                    (30, 130),
        cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
        
    cv2.putText(frame, gaze_status, (30, 40),
                cv2.FONT_HERSHEY_SIMPLEX, 1.0, color, 2)
    if lip_status == "SPEAKING (FLAG)":
        cv2.putText(frame, lip_status, (30, 120),
        cv2.FONT_HERSHEY_SIMPLEX, 0.8, lip_color, 2)

    cv2.imshow("Gaze + Lip Sync Detection", frame)
    
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
