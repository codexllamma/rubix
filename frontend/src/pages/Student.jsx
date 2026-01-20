import React, { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Peer from "simple-peer";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertCircle, Eye, MonitorX, Users, ClipboardX, ArrowRight, FileText } from "lucide-react";

// Reusable Rule Component
function RuleItem({ icon: Icon, title, desc }) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-xl bg-white/60 border border-white/50 hover:bg-white/80 transition-colors">
      <div className="h-8 w-8 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4 text-rose-500" />
      </div>
      <div>
        <h4 className="text-sm font-bold text-slate-800">{title}</h4>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

const Student = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const peerRef = useRef(null);

  // audio refs so we can cleanly stop them
  const audioContextRef = useRef(null);
  const audioProcessorRef = useRef(null);
  const audioSourceRef = useRef(null);

  const [status, setStatus] = useState("Connecting...");
  const [isConnected, setIsConnected] = useState(false);

  // ✅ FIX: studentId was missing
  const [studentId] = useState(() => `STUDENT_${Math.floor(Math.random() * 900) + 100}`);

  const location = useLocation();
  const navigate = useNavigate();
  const username = location.state?.username || "Student";

  useEffect(() => {
    let intervalId = null; // ✅ FIX: intervalId was missing

    // 1) Camera
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480 }, audio: true })
      .then((stream) => {
        if (videoRef.current) videoRef.current.srcObject = stream;

        // --- AUDIO MONITORING ---
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        audioContextRef.current = audioContext;

        const source = audioContext.createMediaStreamSource(stream);
        audioSourceRef.current = source;

        const processor = audioContext.createScriptProcessor(2048, 1, 1);
        audioProcessorRef.current = processor;

        source.connect(processor);
        processor.connect(audioContext.destination);

        processor.onaudioprocess = (e) => {
          // only send audio level if WS is open
          if (socketRef.current?.readyState === WebSocket.OPEN) {
            const inputData = e.inputBuffer.getChannelData(0);
            let sum = 0;

            for (let i = 0; i < inputData.length; i++) {
              sum += inputData[i] * inputData[i];
            }

            const volume = Math.sqrt(sum / inputData.length);

            socketRef.current.send(JSON.stringify({ audio_level: volume }));
          }
        };
      })
      .catch((err) => {
        console.error("Camera Error:", err);
        setStatus("Camera Error");
      });

    // 2) WebSocket
    const WS_BASE = import.meta.env.VITE_WS_HOST; // should be wss://domain
    if (!WS_BASE) {
      console.error("❌ Missing VITE_WS_HOST in .env");
      setStatus("Missing WS Config");
      return;
    }

    const socket = new WebSocket(`${WS_BASE}/ws/${studentId}`);
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("✅ WS Connected");
      setStatus("Monitoring Active");
      setIsConnected(true);

      // Start sending frames after WS open
      intervalId = setInterval(() => {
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

              // ✅ Blob -> ArrayBuffer for FastAPI bytes
              const buffer = await blob.arrayBuffer();
              socketRef.current.send(buffer);
            } catch (e) {
              console.error("Frame send error:", e);
            }
          }, "image/jpeg", 0.4);
        } catch (e) {
          console.error("Interval error:", e);
        }
      }, 1000);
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
      } catch {
        // ignore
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

      // stop audio nodes
      try {
        audioProcessorRef.current?.disconnect();
      } catch {}
      try {
        audioSourceRef.current?.disconnect();
      } catch {}
      try {
        audioContextRef.current?.close();
      } catch {}

      // stop camera tracks
      try {
        const stream = videoRef.current?.srcObject;
        if (stream) stream.getTracks().forEach((t) => t.stop());
      } catch {}
    };
  }, [studentId]);

  const handleProceed = () => {
    navigate("/exam-paper", { state: { username } });
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans text-slate-900 flex flex-col pb-32">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-blue-100/50 rounded-full blur-[120px]" />
      </div>

      <Navbar isConnected={isConnected} />

      <main className="flex-1 flex flex-col items-center pt-10 px-6 relative z-10">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 shadow-sm mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Live Proctoring</span>
          </div>

          <h2 className="text-3xl font-black tracking-tight text-slate-900">
            {username}'s <span className="text-blue-600">Exam Session</span>
          </h2>

          <p className="text-xs text-slate-400 mt-2 font-bold">
            {studentId} • {status}
          </p>
        </motion.div>

        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative group w-full max-w-3xl mb-12"
        >
          <div className="absolute -inset-1 rounded-[34px] bg-gradient-to-b from-blue-500/20 to-purple-500/20 blur-md -z-10" />

          <div className="relative border-[6px] border-white rounded-[32px] overflow-hidden shadow-2xl bg-black aspect-video">
            <div className="absolute top-6 left-6 z-30 flex items-center gap-3">
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider backdrop-blur-md border shadow-lg
                ${
                  isConnected
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                    : "bg-red-500/20 text-red-300 border-red-500/30"
                }`}
              >
                {status}
              </div>
            </div>

            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
            <canvas ref={canvasRef} width="640" height="480" className="hidden" />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="w-full max-w-3xl">
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/50 shadow-xl p-8">
            <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
              <AlertCircle className="h-5 w-5 text-rose-500" />
              <h3 className="text-lg font-bold text-slate-800">Active Exam Rules</h3>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <RuleItem icon={MonitorX} title="No Tab Switching" desc="Focus on the exam window. Switching tabs is logged as a violation." />
              <RuleItem icon={Eye} title="Maintain Eye Contact" desc="Look at the screen. Looking away frequently triggers alerts." />
              <RuleItem icon={Users} title="No External Help" desc="Presence of other people in the frame is strictly prohibited." />
              <RuleItem icon={ClipboardX} title="Clipboard Locked" desc="Copy and paste functionality is disabled for this session." />
            </div>
          </div>
        </motion.div>
      </main>

      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-lg border-t border-slate-200 z-50 flex justify-center shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]"
      >
        <div className="w-full max-w-3xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">Environment Secure</p>
              <p className="text-xs text-slate-500">Ready to load question paper</p>
            </div>
          </div>

          <button
            onClick={handleProceed}
            disabled={!isConnected}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95
                ${
                  isConnected
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-500/25"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
          >
            Proceed to Questions
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Student;
