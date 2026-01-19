import cv2
import mediapipe as mp
import numpy as np
from scipy.spatial import distance as dist
from datetime import datetime, timedelta
import sys
import threading
import sounddevice as sd

# ---------------------------
# MediaPipe Setup (Visual)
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
# MediaPipe Setup (Audio)
# ---------------------------
from mediapipe.tasks import python
from mediapipe.tasks.python import audio

# Global flag to share between Audio Thread and Video Loop
is_speech_detected = False
MODEL_PATH = 'yamnet.tflite'

def audio_callback(result, timestamp_ms):
    global is_speech_detected
    if result.classifications:
        categories = result.classifications[0].categories
        for category in categories:
            # Lowering threshold to 0.35 can help if your mic is quiet
            if category.category_name == 'Speech' and category.score > 0.35:
                is_speech_detected = True
                return
    is_speech_detected = False

# ---------------------------
# Audio Stream Thread
# ---------------------------
def run_audio_stream():
    sample_rate = 16000 
    # YAMNet needs about 0.975s of audio to detect speech reliably.
    # 15600 samples at 16kHz is roughly that duration.
    block_size = 15600 
    
    # Use Index 1 from your sounddevice list
    device_index = 1 
    
    base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
    options = audio.AudioClassifierOptions(
        base_options=base_options,
        running_mode=audio.RunningMode.AUDIO_STREAM,
        max_results=3,
        result_callback=audio_callback
    )
    
    def sd_callback(indata, frames, time, status):
        if status:
            print(f"Audio Buffer Status: {status}")
        
        # Convert audio chunk to the format MediaPipe expects
        audio_clip = indata.flatten().astype(np.float32)
        audio_data = audio.AudioData.create_from_array(audio_clip, sample_rate)
        
        # Pass to the classifier with a microsecond timestamp
        classifier.classify_async(audio_data, int(datetime.now().timestamp() * 1000))

    try:
        with audio.AudioClassifier.create_from_options(options) as classifier:
            # Explicitly setting device=1 to match your Realtek Microphone Array
            with sd.InputStream(device=device_index, 
                              channels=1, 
                              samplerate=sample_rate, 
                              blocksize=block_size, 
                              callback=sd_callback):
                print(f"--- Audio Stream Started on Device {device_index} ---")
                while True: 
                    sd.sleep(1000)
    except Exception as e:
        print(f"Audio Thread Error: {e}")
audio_thread = threading.Thread(target=run_audio_stream, daemon=True)
audio_thread.start()

# ---------------------------
# Helper Functions
# ---------------------------
LEFT_EYE = [33, 160, 158, 133, 153, 144]
RIGHT_EYE = [362, 385, 387, 263, 373, 380]
MOUTH_INNER = [13, 14] # Top lip (13) and Bottom lip (14)

def draw_eye_points(frame, landmarks, eye_indices, w, h, color=(0, 255, 255)):
    points = []
    for i in eye_indices:
        x = int(landmarks[i].x * w)
        y = int(landmarks[i].y * h)
        points.append((x, y))
        cv2.circle(frame, (x, y), 2, color, -1)
    cv2.polylines(frame, [np.array(points, dtype=np.int32)], True, color, 1)

def eye_aspect_ratio(eye):
    A = dist.euclidean(eye[1], eye[5])
    B = dist.euclidean(eye[2], eye[4])
    C = dist.euclidean(eye[0], eye[3])
    return (A + B) / (2.0 * C)

def get_mouth_distance(landmarks, w, h):
    # Calculate vertical distance between inner lips
    top = (landmarks[13].x * w, landmarks[13].y * h)
    bottom = (landmarks[14].x * w, landmarks[14].y * h)
    return dist.euclidean(top, bottom)

def detect_blink(landmarks, w, h):
    global EYE_CLOSED, closed_frames
    left = [(landmarks[i].x * w, landmarks[i].y * h) for i in LEFT_EYE]
    right = [(landmarks[i].x * w, landmarks[i].y * h) for i in RIGHT_EYE]
    ear_avg = (eye_aspect_ratio(left) + eye_aspect_ratio(right)) / 2.0

    blink_detected = False
    if ear_avg < EAR_THRESHOLD:
        closed_frames += 1
        if closed_frames >= MIN_FRAMES_CLOSED:
            EYE_CLOSED = True
    else:
        if EYE_CLOSED:
            blink_detected = True
        EYE_CLOSED = False
        closed_frames = 0
    return blink_detected, ear_avg

# ---------------------------
# Camera Setup
# ---------------------------
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("❌ Could not open camera")
    sys.exit(1)

blink_times = []
BLINK_WINDOW = timedelta(seconds=3)
MIN_BLINKS = 2

# Global tracking vars
EYE_CLOSED = False
EAR_THRESHOLD = 0.25
MIN_FRAMES_CLOSED = 2
closed_frames = 0

print("Camera started. Press 'q' to quit.")

# ---------------------------
# Main Loop
# ---------------------------
while True:
    ret, frame = cap.read()
    if not ret: break

    h, w = frame.shape[:2]
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    now = datetime.now()

    # ---- Face Detection ----
    detections = face_detection.process(rgb)

    # ---- Face Mesh & Blink & Mouth ----
    mesh_result = face_mesh.process(rgb)
    is_mouth_moving = False
    mouth_dist = 0

    if mesh_result.multi_face_landmarks:
        for face_landmarks in mesh_result.multi_face_landmarks:
            landmarks = face_landmarks.landmark

            # 1. Blink Detection
            blink, ear = detect_blink(landmarks, w, h)
            if blink: blink_times.append(now)

            # 2. Mouth Detection (New)
            mouth_dist = get_mouth_distance(landmarks, w, h)
            # Threshold: > 5 pixels implies mouth is slightly open/moving
            if mouth_dist > 5: 
                is_mouth_moving = True

            # Drawing
            draw_eye_points(frame, landmarks, LEFT_EYE, w, h, (0,139,139))
            draw_eye_points(frame, landmarks, RIGHT_EYE, w, h, (0, 255, 255))
            mp_drawing.draw_landmarks(
                image=frame,
                landmark_list=face_landmarks,
                connections=mp_face_mesh.FACEMESH_TESSELATION,
                landmark_drawing_spec=None,
                connection_drawing_spec=mp_drawing_styles.get_default_face_mesh_tesselation_style()
            )

    # ---- Logic Processing ----
    blink_times = [t for t in blink_times if now - t <= BLINK_WINDOW]
    is_live_blink = len(blink_times) >= MIN_BLINKS

    # Audio-Visual Logic
    if is_speech_detected and is_mouth_moving:
        speaker_status = "GUY TALKING"
        speaker_color = (0, 255, 0) # Green
    elif is_speech_detected and not is_mouth_moving:
        speaker_status = "BG NOISE (TV/Other)"
        speaker_color = (0, 165, 255) # Orange
    else:
        speaker_status = "SILENT"
        speaker_color = (200, 200, 200) # Gray

    # ---- Visualizing Bounding Box ----
    if detections.detections:
        for det in detections.detections:
            box = det.location_data.relative_bounding_box
            x1, y1 = int(box.xmin * w), int(box.ymin * h)
            x2, y2 = int((box.xmin + box.width) * w), int((box.ymin + box.height) * h)
            cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 0, 0), 2)

    # ---- UI Text Overlays ----
    
    # 1. Liveness (Blink) Status
    liveness_status = "LIVE USER" if is_live_blink else "SUSPECT"
    liveness_color = (0, 255, 0) if is_live_blink else (0, 0, 255)
    cv2.putText(frame, liveness_status, (30, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.0, liveness_color, 2)
    cv2.putText(frame, f"Blinks: {len(blink_times)}", (30, 80), cv2.FONT_HERSHEY_SIMPLEX, 0.6, liveness_color, 2)

    # 2. Audio-Visual Status
    cv2.putText(frame, f"AV Check: {speaker_status}", (30, 140), cv2.FONT_HERSHEY_SIMPLEX, 0.8, speaker_color, 2)
    cv2.putText(frame, f"Mouth Dist: {int(mouth_dist)}", (30, 170), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255,255,255), 1)

    cv2.imshow("Face Liveness & AV Detection", frame)
    if cv2.waitKey(1) & 0xFF == ord("q"): break

cap.release()
cv2.destroyAllWindows()