# RubixAI — AI-Powered Online Exam Proctoring Platform

**RubixAI** is a full-stack, real-time online examination and AI proctoring platform built with **React**, **FastAPI**, **WebSockets**, **WebRTC**, **MediaPipe**, and **YOLOv8**. It combines browser-lockdown telemetry with server-side computer vision and audio-lip-sync analysis to monitor exam integrity and surface live trust scores and evidence snapshots to proctors.

---

## Key Features

### Student Experience & Exam Lockdown
- **3D Interactive Portal (`/`)**: Animated landing experience built with React Three Fiber (`@react-three/fiber`), Framer Motion, and a unified login modal.
- **Pre-Exam System Check (`/testingRules`, `/student`)**: Automated hardware diagnostics and webcam/microphone preview before entering the exam.
- **Fullscreen Exam Environment (`/exam-paper`)**:
  - Timed multiple-choice assessment with question navigation, flagging, and positive/negative scoring (`frontend/src/data/questions.js`).
  - Automatic detection of **tab switches** (`TAB_SWITCH`), **fullscreen exits** (`FULLSCREEN_EXIT`), and **window focus loss** (`WINDOW_BLUR`).
  - **5-Strike Auto-Termination**: Reaching 5 browser violations automatically ends the exam and logs the termination to the proctor.
- **Student Portal (`/dashboard`, `/results`, `/history`, `/settings`)**: Overview dashboard, GPA/exam analytics, attempt history, and profile preferences.

### AI Proctoring Engine (`backend/main.py`)
Webcam frames and microphone audio levels are streamed over WebSockets (`/ws/{client_id}`) and analyzed in real time:
- **Mobile Phone Detection**: Runs **YOLOv8 (`yolov8s.pt`)** to detect `cell phone` objects (`conf > 0.5`).
- **Presence & Multi-Face Detection**: Uses **MediaPipe Face Mesh** (`max_num_faces=2`) to flag `CANDIDATE MISSING` and `MULTIPLE FACES`.
- **Head Pose & Gaze Tracking**: Estimates 3D head pose (`cv2.solvePnP`) with exponential moving average (EMA) smoothing, auto-calibrated baseline, and hysteresis thresholds to detect `LOOKING AWAY`.
- **Talking / Lip-Sync Detection**: Correlates MediaPipe mouth-opening distance (landmarks `13` & `14`) with client/server audio RMS thresholds (`sounddevice`) to flag `TALKING DETECTED`.
- **Automated Evidence Capture**: Encodes and attaches Base64 JPEG snapshots whenever a `HIGH`-risk event occurs.

### Proctor Live Dashboard (`/proctor`)
- **Live Student Queue**: Automatically prioritizes candidates by highest risk level and lowest trust score.
- **Real-Time Trust Score**: Starts at `100%` (`1.0`) and applies weighted deductions per flagged event:
  - Phone detected: `-25%`
  - Candidate missing: `-15%`
  - Multiple faces / browser violation: `-10%`
  - Talking / looking away: `-5%`
- **On-Demand Live WebRTC Stream**: Proctors can toggle a peer-to-peer live video/audio stream (`simple-peer` over WebSocket signaling) for any active student.
- **Evidence Timeline**: Displays up to the 50 most recent risk events and captured snapshots per candidate.

---

## Architecture

```mermaid
flowchart LR
    S["Student Browser (/exam-paper)"] -- "JPEG Frames + Audio Level + Violations (WS)" --> B["FastAPI WebSocket Server (/ws/{client_id})"]
    B -- "YOLOv8 + MediaPipe + Head Pose" --> B
    B -- "Risk Alerts + Base64 Snapshots (WS)" --> P["Proctor Dashboard (/proctor)"]
    S <-- "Live Video / Audio (WebRTC via simple-peer)" --> P
    B -- "WebRTC Offer/Answer Relay (WS)" --> P
    B -- "WebRTC Offer/Answer Relay (WS)" --> S
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite (`rolldown-vite`), React Router v7, Tailwind CSS, Radix UI, Framer Motion, React Three Fiber, Recharts, Lucide & Tabler Icons |
| **Real-Time Transport** | Native WebSockets, WebRTC (`simple-peer`) |
| **Backend** | Python, FastAPI, Uvicorn, ThreadPoolExecutor |
| **AI & Computer Vision** | Ultralytics YOLO (`yolov8s.pt` / `yolo11n.pt`), MediaPipe Face Mesh, OpenCV (`cv2`), NumPy, SciPy, SoundDevice |

---

## Project Structure

```text
rubix/
├── backend/
│   ├── main.py                # FastAPI WebSocket server & AI proctoring pipeline
│   ├── a.py                   # Standalone OpenCV prototype (gaze, lip-sync, YOLOv8)
│   ├── bl.py                  # Standalone CV prototype (YOLO11n, iris tracking, EAR blink/liveness)
│   ├── cg.py                  # Standalone CV prototype (gaze ratio, liveness, object detection)
│   ├── debug_mp.py            # MediaPipe path verification helper
│   ├── requirements.txt       # Python environment dependencies
│   ├── yolov8s.pt             # YOLOv8s weights used by main.py & a.py
│   ├── yolo11n.pt             # YOLO11n weights used by bl.py & cg.py
│   └── yolov8n.pt             # YOLOv8n weights
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI, exam controls, sidebar, and navbars
│   │   ├── context/
│   │   │   ├── ProctoringContext.jsx  # WebSocket, frame capture, audio RMS & WebRTC client
│   │   │   └── UserContext.jsx        # Global user profile state
│   │   ├── data/
│   │   │   └── questions.js   # Sample MCQ exam dataset
│   │   ├── pages/             # Landingpage, login, DashBoard, testingRules, Student, Exam, Proctor, etc.
│   │   ├── App.jsx            # Client-side route definitions
│   │   └── main.jsx           # App entry point & browser polyfills
│   ├── package.json
│   └── vite.config.js
└── requirements.txt           # Root Python dependencies snapshot
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **Python** (3.10 recommended for MediaPipe & Ultralytics compatibility)
- Webcam and microphone permissions enabled in the browser

### 1. Backend Setup

```bash
cd backend

# Create and activate a virtual environment (Windows PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

> **Note:** `backend/requirements.txt` is an environment freeze that includes local conda wheel references on some packages. If `pip install -r requirements.txt` fails on platform-specific local paths, install the core packages directly:
> ```bash
> pip install fastapi uvicorn websockets ultralytics mediapipe opencv-python numpy scipy sounddevice
> ```

Start the FastAPI server from the `backend/` directory (so model weights like `yolov8s.pt` resolve cleanly):

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend Setup

Create or update `frontend/.env` with your WebSocket backend URL:

```env
# Local development
VITE_WS_HOST=ws://localhost:8000

# Or when exposing the backend over HTTPS/WSS (e.g., Cloudflare Tunnel / zrok)
# VITE_WS_HOST=wss://your-tunnel-domain.trycloudflare.com
```

Install dependencies and start the Vite development server:

```bash
cd frontend
npm install
npm run dev
```

### 3. Available Frontend Scripts

Run from `frontend/`:
- `npm run dev` — Start the local development server
- `npm run build` — Build production assets into `frontend/dist`
- `npm run lint` — Run ESLint across the frontend codebase
- `npm run preview` — Preview the production build locally

---

## Usage Walkthrough

1. Open the app in your browser (typically `http://localhost:5173`).
2. Click **Enter Portal** on the landing page to open the login modal:
   - **Proctor Login**: Enter username `admin` and password `admin` to navigate to `/proctor`.
   - **Student Login**: Enter any other username and password to open `/dashboard`.
3. As a **Student**, navigate through **System Check / Rules** (`/testingRules` or `/student`) and proceed to `/exam-paper` to start the proctored assessment.
4. As a **Proctor** on `/proctor`, monitor incoming candidate alerts, inspect violation snapshots, track live trust scores, and toggle **Live Feed** to establish a direct WebRTC video/audio stream.

---

## Standalone CV Scripts (Optional)

Inside `backend/`, you can also run the standalone OpenCV webcam prototypes directly:
- `python a.py` — Gaze calibration, lip-sync, multi-face, and phone detection overlay.
- `python bl.py` / `python cg.py` — Adds YOLO11n phone/headphone detection, iris gaze ratios, blink-based EAR liveness, and blur spoofing checks.
- Press `q` in the OpenCV window to quit.
