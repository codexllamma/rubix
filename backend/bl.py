import cv2
import mediapipe as mp
import numpy as np
from scipy.spatial import distance as dist
from datetime import datetime
import threading
import sounddevice as sd
import os
import math

# ---------------------------
# MediaPipe Setup
# ---------------------------
mp_face_mesh = mp.solutions.face_mesh
mp_drawing = mp.solutions.drawing_utils
mp_drawing_styles = mp.solutions.drawing_styles

# ---------------------------
# Head Pose Smoothing
# ---------------------------
# ---------------------------
# Sensitivity control
# ---------------------------
SMOOTHING_ALPHA = 0.15      # lower = smoother (was 0.65)
SENSITIVITY_SCALE_YAW = 0.27
SENSITIVITY_SCALE_PITCH = 0.27

# Hysteresis thresholds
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

TOLERANCE_DEG = 15.0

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
face_mesh = mp_face_mesh.FaceMesh(refine_landmarks=True, max_num_faces=4)
prev_face_count = 0
face_log_file = "multi_face_log.txt"

gaze_status = "CALIBRATING..."
gaze_state = "ON"

while True:
    ret, frame = cap.read()
    color = (255, 255, 255)  # default text color
    if not ret:
        break
    # ---- No face handling ----


    h, w = frame.shape[:2]
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    result = face_mesh.process(rgb)
    current_face_count = 0
    if result.multi_face_landmarks:
        current_face_count = len(result.multi_face_landmarks)
        if current_face_count == 0:
            gaze_status = "NO FACE"
        color = (0, 255, 255)  # yellow
    # ---- Multi-face detection logging ----
    if current_face_count > prev_face_count and current_face_count > 1:
        log_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        log_msg = f"[{log_time}] Additional face detected. Total faces: {current_face_count}\n"

        print(log_msg.strip())

        with open(face_log_file, "a") as f:
            f.write(log_msg)

    prev_face_count = current_face_count

    if result.multi_face_landmarks:
        for face in result.multi_face_landmarks:
            landmarks = face.landmark

            yaw_raw, pitch_raw, roll_raw = estimate_head_pose(landmarks, w, h)
            # Reduce sensitivity
            yaw_raw *= SENSITIVITY_SCALE_YAW
            pitch_raw *= SENSITIVITY_SCALE_PITCH

            smoothed_yaw = smooth_value(smoothed_yaw, yaw_raw, SMOOTHING_ALPHA)
            smoothed_pitch = smooth_value(smoothed_pitch, pitch_raw, SMOOTHING_ALPHA)
            smoothed_roll = smooth_value(smoothed_roll, roll_raw, SMOOTHING_ALPHA)

            # ---- Baseline calibration ----
            if not BASELINE_SET:
                BASELINE_YAW = smoothed_yaw
                BASELINE_PITCH = smoothed_pitch
                BASELINE_SET = True
                gaze_status = "CALIBRATED"

            # ---- Gaze check ----
            dyaw = smoothed_yaw - BASELINE_YAW
            dpitch = smoothed_pitch - BASELINE_PITCH

            # ---- Gaze check with hysteresis ----
            if gaze_state == "ON":
                if abs(dyaw) > OFF_LIMIT or abs(dpitch) > OFF_LIMIT:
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


            # ---- Draw eyes ----
            draw_eye_points(frame, landmarks, LEFT_EYE, w, h, (0,139,139))
            draw_eye_points(frame, landmarks, RIGHT_EYE, w, h, (0,255,255))

            # ---- Draw face mesh ----
            mp_drawing.draw_landmarks(
                image=frame,
                landmark_list=face,
                connections=mp_face_mesh.FACEMESH_TESSELATION,
                landmark_drawing_spec=None,
                connection_drawing_spec=mp_drawing_styles.get_default_face_mesh_tesselation_style()
            )

    # ---- UI ----
    cv2.putText(frame, gaze_status, (30, 50),
                cv2.FONT_HERSHEY_SIMPLEX, 1.0, color, 2)

    cv2.putText(frame, f"Yaw: {smoothed_yaw:.1f}  Pitch: {smoothed_pitch:.1f}",
                (30, 90), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255,255,0), 2)
    if current_face_count > 1:
        cv2.putText(frame, "MULTIPLE FACES DETECTED",
                    (30, 130),
        cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)

    cv2.imshow("Gaze Detection", frame)
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
