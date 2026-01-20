import React, { createContext, useContext, useMemo, useRef, useState } from "react";
import Peer from "simple-peer/simplepeer.min.js";

const ProctoringContext = createContext(null);

export const ProctoringProvider = ({ children }) => {
  const WS_BASE = import.meta.env.VITE_WS_HOST;

  const socketRef = useRef(null);
  const peerRef = useRef(null);
  const isProctoringRef = useRef(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const intervalRef = useRef(null);
  const mediaStreamRef = useRef(null);

  // audio refs
  const audioContextRef = useRef(null);
  const audioProcessorRef = useRef(null);
  const audioSourceRef = useRef(null);

  const [studentId] = useState(() => `STUDENT_${Math.floor(Math.random() * 900) + 100}`);
  const [status, setStatus] = useState("Idle");
  const [isConnected, setIsConnected] = useState(false);
  const [isProctoring, setIsProctoring] = useState(false);

  const attachVideoRef = (ref) => {
    videoRef.current = ref?.current || ref;
    if (videoRef.current && mediaStreamRef.current) {
      videoRef.current.srcObject = mediaStreamRef.current;
    }
  };

  const attachCanvasRef = (ref) => {
    canvasRef.current = ref?.current || ref;
  };

  const safeSendJSON = (obj) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(obj));
    }
  };

  const connectWS = () => {
    if (!WS_BASE) {
      console.error("❌ Missing VITE_WS_HOST in .env");
      setStatus("Missing WS Config");
      return;
    }

    if (socketRef.current && [WebSocket.OPEN, WebSocket.CONNECTING].includes(socketRef.current.readyState)) {
      return;
    }

    const socket = new WebSocket(`${WS_BASE}/ws/${studentId}`);
    socketRef.current = socket;

    setStatus("Connecting...");
    setIsConnected(false);

    socket.onopen = () => {
      console.log("✅ WS Connected");
      setStatus("Monitoring Active");
      setIsConnected(true);
    };

    socket.onerror = (e) => {
      console.log("❌ WS Error", e);
    };

    socket.onclose = (e) => {
      console.log("🔴 WS Closed", e.code, e.reason);
      setStatus("Disconnected");
      setIsConnected(false);
      setIsProctoring(false);
    };

    socket.onmessage = (event) => {

  let data;
  try {
    data = JSON.parse(event.data);
  } catch {
    console.warn("⚠️ Invalid WS message", event.data);
    return;
  }


  /* ---------------- STOP LIVE ---------------- */
  if (data.type === "stop_live") {
    console.log("🛑 Proctor stopped live feed");
    peerRef.current?.destroy();
    peerRef.current = null;
    return;
  }

  /* ---------------- WEBRTC SIGNAL ---------------- */
  if (data.type !== "signal") return;

  console.log("☎️ Signal received from Proctor");

  if (!mediaStreamRef.current) {
    console.error("❌ FAIL: No media stream when signal arrived");
    return;
  }

  if (!mediaStreamRef.current) {
    console.warn("⚠️ No media stream yet. Start camera before WebRTC.");
    return;
  }

  if (!peerRef.current) {
    console.log("✅ Creating Student Peer (non-initiator)");

    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream: mediaStreamRef.current,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
    });

    /* ✅ STUDENT → PROCTOR (ONLY ONE SIGNAL HANDLER) */
    peer.on("signal", (signal) => {
      if (socketRef.current?.readyState !== WebSocket.OPEN) {
        console.error("❌ FAIL: WS not open while sending signal");
        return;
      }

      console.log("📤 Student sending ANSWER to proctor");

      socketRef.current.send(
        JSON.stringify({
          type: "signal",
          target_id: "proctor",
          signal,
        })
      );
    });


    peer.on("connect", () => {
      console.log("🟢 WebRTC CONNECTED (Student)");
    });


    peer.on("stream", (stream) => {
      console.log(`🎥 [stream] Received stream from ${studentId}`, stream);
      setActiveStreams((prev) => ({ ...prev, [studentId]: stream }));
    });

    peer.on("track", (track, stream) => {
      console.log(`🎥 [track] Received track from ${studentId}`, track.kind);

      if (stream) {
        setActiveStreams((prev) => ({ ...prev, [studentId]: stream }));
      }
    });

    peer.on("close", () => {
      console.log("🧹 Student WebRTC CLOSED");
      peerRef.current = null;
      hasSignaledRef.current = false;
    });

    peer.on("error", (err) => {
      console.error("❌ Student WebRTC ERROR:", err);
      peerRef.current = null;
    });

    peerRef.current = peer;
  }
  if (hasSignaledRef.current) {
    console.warn("⚠️ Offer already applied, ignoring");
    return;
  }

  hasSignaledRef.current = true;

  queueMicrotask(() => {
  try {
    console.log(
  "✅ Applying signal:",
  data.signal.type,
  "hasSignaled:",
  hasSignaledRef.current,
  "student:",
  studentId
);

    peerRef.current?.signal(data.signal);
  } catch (e) {
    console.error("❌ peer.signal() crashed", e);
    peerRef.current = peer;
  }

  console.log("✅ Incoming signal type:", data.signal?.type);

  let incomingSignal = data.signal;
  if (typeof incomingSignal === "string") {
    try {
      incomingSignal = JSON.parse(incomingSignal);
    } catch (e) {
      console.error("❌ Invalid incoming signal JSON:", e);
      return;
    }
  }

  console.log("✅ Applying signal:", incomingSignal?.type);
  peerRef.current.signal(incomingSignal);
}

  } catch {
    // ignore
  }
};


  };

  const sendEvent = (payload) => {
  try {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(payload));
    } else {
      console.warn("⚠️ sendEvent failed, WS not open", payload);
    }
  } catch (e) {
    console.error("❌ sendEvent error:", e);
  }
  };


  const stopFrameLoop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startFrameLoop = () => {
    stopFrameLoop();

    const intervalMs = 2000

    intervalRef.current = setInterval(() => {
      try {
        if (!isProctoringRef.current) return;

        if (socketRef.current?.readyState !== WebSocket.OPEN) return;
        if (!videoRef.current || !canvasRef.current) return;

        const v = videoRef.current;
        const c = canvasRef.current;

        if (v.readyState < 2 || v.videoWidth === 0) {
          console.log("⚠️ Video not ready", { readyState: v.readyState, w: v.videoWidth, h: v.videoHeight });
          return;
        }

        const w = 640;
        const h = 480;

        c.width = w;
        c.height = h;

        const ctx = c.getContext("2d");
        ctx.drawImage(v, 0, 0, w, h);

        c.toBlob((blob) => {
          if (!blob) return;
          if (socketRef.current?.readyState !== WebSocket.OPEN) return;

          // ✅ BEST: send blob directly
          socketRef.current.send(blob);
        }, "image/jpeg", 0.6);
      } catch (e) {
        console.error("Frame loop error:", e);
      }
    }, intervalMs);
  };

  const startAudioMonitoring = (stream) => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);
      audioSourceRef.current = source;

      const processor = audioContext.createScriptProcessor(2048, 1, 1);
      audioProcessorRef.current = processor;

      source.connect(processor);
      processor.connect(audioContext.destination);

      processor.onaudioprocess = (e) => {
        if (!isProctoring) return;
        if (socketRef.current?.readyState !== WebSocket.OPEN) return;

        const inputData = e.inputBuffer.getChannelData(0);
        let sum = 0;
        for (let i = 0; i < inputData.length; i++) sum += inputData[i] * inputData[i];
        const volume = Math.sqrt(sum / inputData.length);

        safeSendJSON({ audio_level: volume });
      };
    } catch (err) {
      console.error("Audio monitoring error:", err);
    }
  };

  const stopAudioMonitoring = async () => {
    try {
      audioProcessorRef.current?.disconnect();
    } catch {}
    try {
      audioSourceRef.current?.disconnect();
    } catch {}
    try {
      await audioContextRef.current?.close();
    } catch {}

    audioProcessorRef.current = null;
    audioSourceRef.current = null;
    audioContextRef.current = null;
  };

  const startProctoring = async ({ fps = 2 } = {}) => {
    
    setIsProctoring(true);
    isProctoringRef.current = true;

    try {
      if (!videoRef.current) {
        console.error("❌ No videoRef attached. Attach in Exam.jsx before starting proctoring.");
        setStatus("No Camera Attached");
        return;
      }

      setStatus("Starting Camera...");

      // ✅ Start camera HERE but attach to Exam.jsx video element
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: true,
      });

      console.log(
  "🎥 STUDENT TRACKS:",
  stream.getTracks().map((t) => `${t.kind}:${t.readyState}:${t.enabled}`)
);


      mediaStreamRef.current = stream;
      videoRef.current.srcObject = stream;

      videoRef.current.onloadedmetadata = async () => {
        try {
          await videoRef.current.play();
          console.log("✅ Video playing");
        } catch (e) {
          console.error("❌ Video play failed:", e);
        }
      };

      connectWS();

      setIsProctoring(true);
      setStatus("Monitoring Active");

      startAudioMonitoring(stream);
      startFrameLoop(fps);
    } catch (err) {
      console.error("❌ startProctoring error:", err);
      setStatus("Camera Error");
      setIsProctoring(false);
    }
  };

  const stopProctoring = async () => {
    setIsProctoring(false);
    isProctoringRef.current = false;
     hasSignaledRef.current = false;
    setStatus("Stopped");

    stopFrameLoop();
    await stopAudioMonitoring();

    try {
      peerRef.current?.destroy();
    } catch {}
    peerRef.current = null;

    try {
      const stream = mediaStreamRef.current;
      if (stream) stream.getTracks().forEach((t) => t.stop());
    } catch {}
    
    mediaStreamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const value = useMemo(
    () => ({
      studentId,
      status,
      isConnected,
      isProctoring,
      attachVideoRef,
      attachCanvasRef,
      startProctoring,
      stopProctoring,
      sendEvent,
    }),
    [studentId, status, isConnected, isProctoring]
  );

  return <ProctoringContext.Provider value={value}>{children}</ProctoringContext.Provider>;
};

export const useProctoring = () => {
  const ctx = useContext(ProctoringContext);
  if (!ctx) throw new Error("useProctoring must be used inside ProctoringProvider");
  return ctx;
};