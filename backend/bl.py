import cv2
import mediapipe as mp
import numpy as np
from scipy.spatial import distance as dist
from datetime import datetime, timedelta
import sys

# ---------------------------
# MediaPipe Setup
# ---------------------------
mp_face_mesh = mp.solutions.face_mesh
mp_face_detection = mp.solutions.face_detection
mp_drawing = mp.solutions.drawing_utils
mp_drawing_styles = mp.solutions.drawing_styles


face_mesh = mp_face_mesh.FaceMesh(
    refine_landmarks=True,
    static_image_mode=False,
    max_num_faces=2
)

face_detection = mp_face_detection.FaceDetection(
    model_selection=0,
    min_detection_confidence=0.6
)

# ---------------------------
# Eye Blink Detection
# ---------------------------
LEFT_EYE = [33, 160, 158, 133, 153, 144]
RIGHT_EYE = [362, 385, 387, 263, 373, 380]
def draw_eye_points(frame, landmarks, eye_indices, w, h, color=(0, 255, 255)):
    points = []
    for i in eye_indices:
        x = int(landmarks[i].x * w)
        y = int(landmarks[i].y * h)
        points.append((x, y))
        cv2.circle(frame, (x, y), 2, color, -1)  # draw point

    # draw eye contour
    cv2.polylines(frame, [np.array(points, dtype=np.int32)], True, color, 1)


FACE_OUTLINE = [
    10, 338, 297, 332, 284, 251, 389, 356, 454,
    323, 361, 288, 397, 365, 379, 378, 400,
    377, 152, 148, 176, 149, 150, 136, 172,
    58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
]

def eye_aspect_ratio(eye):
    A = dist.euclidean(eye[1], eye[5])
    B = dist.euclidean(eye[2], eye[4])
    C = dist.euclidean(eye[0], eye[3])
    return (A + B) / (2.0 * C)

def detect_blink(landmarks, w, h):
    global EYE_CLOSED, closed_frames

    left = [(landmarks[i].x * w, landmarks[i].y * h) for i in LEFT_EYE]
    right = [(landmarks[i].x * w, landmarks[i].y * h) for i in RIGHT_EYE]

    ear_left = eye_aspect_ratio(left)
    ear_right = eye_aspect_ratio(right)
    ear_avg = (ear_left + ear_right) / 2.0

    blink_detected = False

    if ear_avg < EAR_THRESHOLD:
        closed_frames += 1
        if closed_frames >= MIN_FRAMES_CLOSED:
            EYE_CLOSED = True
    else:
        if EYE_CLOSED:
            blink_detected = True   # BLINK CONFIRMED
        EYE_CLOSED = False
        closed_frames = 0

    return blink_detected, ear_avg


# ---------------------------
# Camera
# ---------------------------
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("❌ Could not open camera")
    sys.exit(1)

blink_times = []
BLINK_WINDOW = timedelta(seconds=3)
MIN_BLINKS = 2

print("Camera started. Press 'q' to quit.")

# ---------------------------
# Main Loop
# ---------------------------
EYE_CLOSED = False
EAR_THRESHOLD = 0.25
MIN_FRAMES_CLOSED = 2

closed_frames = 0
while True:
    ret, frame = cap.read()
    if not ret:
        break

    h, w = frame.shape[:2]
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    now = datetime.now()

    # ---- Face Detection ----
    detections = face_detection.process(rgb)

    # ---- Blink Detection ----
    blink_now = False
    mesh_result = face_mesh.process(rgb)

    if mesh_result.multi_face_landmarks:
        for face_landmarks in mesh_result.multi_face_landmarks:
            landmarks = face_landmarks.landmark

            blink, ear = detect_blink(landmarks, w, h)

            if blink:
                blink_times.append(now)

            # 👁 Draw eye landmarks
            draw_eye_points(frame, landmarks, LEFT_EYE, w, h, (0,139,139))   # Left eye
            draw_eye_points(frame, landmarks, RIGHT_EYE, w, h, (0, 255, 255))  # Right eye
            # 🙂 Draw full face landmarks
            mp_drawing.draw_landmarks(
            image=frame,
            landmark_list=face_landmarks,
            connections=mp_face_mesh.FACEMESH_TESSELATION,
            landmark_drawing_spec=None,
            connection_drawing_spec=mp_drawing_styles.get_default_face_mesh_tesselation_style()
        )

        mp_drawing.draw_landmarks(
            image=frame,
            landmark_list=face_landmarks,
            connections=mp_face_mesh.FACEMESH_CONTOURS,
            landmark_drawing_spec=None,
            connection_drawing_spec=mp_drawing_styles.get_default_face_mesh_contours_style()
        )



    blink_times = [t for t in blink_times if now - t <= BLINK_WINDOW]
    blink_detected = len(blink_times) >= MIN_BLINKS

    # ---- Draw faces ----
    if detections.detections:
        for det in detections.detections:
            box = det.location_data.relative_bounding_box
            x1 = int(box.xmin * w)
            y1 = int(box.ymin * h)
            x2 = int((box.xmin + box.width) * w)
            y2 = int((box.ymin + box.height) * h)

            cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 0, 0), 2)

    # ---- Liveness result ----
    if blink_detected:
        status = "LIVE USER"
        color = (0, 255, 0)
    else:
        status = "SUSPECT"
        color = (0, 0, 255)

    cv2.putText(frame, status, (30, 80),
                cv2.FONT_HERSHEY_SIMPLEX, 1.2, color, 3)

    cv2.putText(frame, f"Blinks: {len(blink_times)}",
                (30, 120),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, color, 2)

    cv2.imshow("Face Liveness Detection", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()
