import React, { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Peer from "simple-peer";

const Student = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const peerRef = useRef(null);

  const [status, setStatus] = useState("Connecting...");
  const [isConnected, setIsConnected] = useState(false);

  const [studentId] = useState(() => `STUDENT_${Math.floor(Math.random() * 900) + 100}`);

  useEffect(() => {
    // 1. Setup Camera
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: true })
      .then(stream => {
        if (videoRef.current) videoRef.current.srcObject = stream;
        // --- AUDIO MONITORING LOGIC ---
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const source = audioContext.createMediaStreamSource(stream);
  const processor = audioContext.createScriptProcessor(2048, 1, 1);

  source.connect(processor);
  processor.connect(audioContext.destination);

  processor.onaudioprocess = (e) => {
    // Check if the socket is open before sending
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      const inputData = e.inputBuffer.getChannelData(0);
      let sum = 0;
      
      // Calculate Root Mean Square (RMS) volume
      for (let i = 0; i < inputData.length; i++) {
        sum += inputData[i] * inputData[i];
      }
      const volume = Math.sqrt(sum / inputData.length);

      // Send volume as JSON text to match main.py logic
      socketRef.current.send(JSON.stringify({ "audio_level": volume }));
    }
  };
      })
      .catch(err => {
        console.error("Camera Error:", err);
        setStatus("Camera Error");
      });

    // 2) WebSocket (cloudflared)
    const WS_BASE = import.meta.env.VITE_WS_HOST;
    const socket = new WebSocket(`${WS_BASE}/ws/${studentId}`);
    
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("✅ WS Connected");
      setStatus("Monitoring Active");
      setIsConnected(true);

      // Start sending frames only after connection is open
      intervalId = setInterval(async () => {
        try {
          if (socketRef.current?.readyState !== WebSocket.OPEN) return;
          if (!videoRef.current || !canvasRef.current) return;

          const canvas = canvasRef.current;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(videoRef.current, 0, 0, 640, 480);

          canvas.toBlob(async (blob) => {
            try {
              if (!blob) return;
              if (socketRef.current?.readyState !== WebSocket.OPEN) return;

              // ✅ Convert Blob -> ArrayBuffer (FastAPI receives true bytes)
              const buffer = await blob.arrayBuffer();
              socketRef.current.send(buffer);
            } catch (e) {
              console.error("Frame send error:", e);
            }
          }, "image/jpeg", 0.4);
        } catch (e) {
          console.error("Interval error:", e);
        }
      }, 200);
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        // WebRTC signaling
        if (data.type === "signal") {
          console.log("☎️ Incoming live-feed request from Proctor");

          const peer = new Peer({
            initiator: false,
            trickle: false,
            stream: videoRef.current?.srcObject,
            config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
          });

          peer.on("signal", (signal) => {
            socketRef.current?.send(
              JSON.stringify({
                type: "signal",
                target_id: "proctor",
                signal,
              })
            );
          });

          peer.on("error", (err) => console.error("P2P Error:", err));

          peer.signal(data.signal);
          peerRef.current = peer;
        }
      } catch (err) {
        // ignore non-json
      }
    };

    socket.onerror = (e) => {
      console.log("❌ WS Error", e);
    };

    socket.onclose = (e) => {
      console.log("🔴 WS Closed", e.code, e.reason);
      setStatus("Disconnected");
      setIsConnected(false);

      if (intervalId) clearInterval(intervalId);
    };

    // Cleanup
    return () => {
      if (intervalId) clearInterval(intervalId);

      try {
        socketRef.current?.close();
      } catch {}

      try {
        peerRef.current?.destroy();
      } catch {}

      try {
        const stream = videoRef.current?.srcObject;
        if (stream) stream.getTracks().forEach((t) => t.stop());
      } catch {}
    };
  }, [studentId]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
      <Navbar isConnected={isConnected} />

      <main className="flex-1 flex flex-col items-center justify-center pt-20 px-6">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black tracking-tight text-slate-900 uppercase">
            Official Exam <span className="text-blue-600">Portal</span>
          </h2>
          <p className="text-slate-500 font-medium mt-2 underline decoration-blue-200">
            ID: {studentId} • Status: {status}
          </p>
        </div>

        <div className="relative group">
          <div className="absolute -inset-4 border border-slate-200 rounded-[40px] -z-10 bg-white/50 shadow-xl shadow-slate-200/50" />

          <div className="relative border-[8px] border-white rounded-[32px] overflow-hidden shadow-2xl bg-black aspect-video w-full max-w-3xl">
            <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
              <div className="w-full h-[2px] bg-blue-500/50 shadow-[0_0_15px_#3b82f6] absolute top-0 animate-scan" />
              <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.3)]" />
            </div>

            <div className="absolute top-6 left-6 z-30 flex items-center gap-3">
              <div
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider backdrop-blur-md border shadow-lg transition-colors
                ${
                  isConnected
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                    : "bg-red-500/20 text-red-400 border-red-500/30"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isConnected ? "bg-emerald-400 animate-pulse" : "bg-red-500"
                  }`}
                />
                {isConnected ? "Live Stream Active" : "Offline"}
              </div>
            </div>

            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
            <canvas ref={canvasRef} width="640" height="480" className="hidden" />
          </div>
        </div>

        <div className="mt-12 w-full max-w-2xl bg-white p-6 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-3 gap-6 text-center">
          <div className="opacity-75">
            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Peer Protocol</p>
            <p className="text-sm font-bold text-slate-700">WebRTC P2P</p>
          </div>
          <div className="border-x border-slate-100 px-4">
            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">AI Gaze</p>
            <p className="text-sm font-bold text-slate-700">Active</p>
          </div>
          <div className="opacity-75">
            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Latency</p>
            <p className="text-sm font-bold text-slate-700">Ultra-Low</p>
          </div>
        </div>
      </main>

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 4s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Student;
