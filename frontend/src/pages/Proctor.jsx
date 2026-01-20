import React, { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Peer from "simple-peer";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldAlert, 
  Activity, 
  Video, 
  History, 
  Trash2, 
  User, 
  AlertTriangle, 
  CheckCircle2, 
  Signal 
} from "lucide-react";

const Proctor = () => {
  const [logs, setLogs] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [activeStreams, setActiveStreams] = useState({}); // { student_id: MediaStream }

  const socketRef = useRef(null);
  const peersRef = useRef({}); // { student_id: Peer }

  const WS_BASE = import.meta.env.VITE_WS_HOST;

  // ✅ Debug counters
  const debugRef = useRef({
    totalMessages: 0,
    signalMessages: 0,
    aiMessages: 0,
    unknownMessages: 0,
    parseErrors: 0,
  });

  const startLiveFeed = (studentId) => {
    if (!studentId) {
      console.warn("❌ startLiveFeed called with empty studentId");
      return;
    }

    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      console.warn("❌ Proctor WS not open yet, cannot request live feed");
      return;
    }

    if (peersRef.current[studentId]) {
      console.log("⚠️ Already streaming:", studentId);
      return;
    }

    console.log(`📡 Initiating WebRTC call to ${studentId}`);

    const peer = new Peer({
      initiator: true,
      trickle: false,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
    });

    peer.on("signal", (signal) => {
      console.log(`📤 Sending SIGNAL to backend -> studentId=${studentId}`);

      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: "signal", target_id: studentId, signal }));
      }
    });

    peer.on("stream", (stream) => {
      setActiveStreams((prev) => ({ ...prev, [studentId]: stream }));
    });

    peer.on("close", () => {
      setActiveStreams((prev) => {
        const copy = { ...prev };
        delete copy[studentId];
        return copy;
      });
      delete peersRef.current[studentId];
    });

    peer.on("error", (err) => console.error("❌ Peer error:", err));

    peersRef.current[studentId] = peer;
  };

  useEffect(() => {
    let isMounted = true;

    if (!WS_BASE) {
      console.error("❌ Missing VITE_WS_HOST in .env");
      return;
    }

    const WS_URL = `${WS_BASE}/ws/proctor`;
    console.log("🔌 Proctor connecting to:", WS_URL);

    const socket = new WebSocket(WS_URL);
    socketRef.current = socket;

    socket.onopen = () => {
      if (!isMounted) return;
      console.log("✅ Proctor Dashboard WS Connected");
      setIsConnected(true);

      // ✅ Send hello ping to backend (debug)
      try {
        socket.send(JSON.stringify({ type: "PROCTOR_HELLO", ts: Date.now() }));
      } catch {}
    };

    socket.onmessage = (event) => {
      if (!isMounted) return;

      debugRef.current.totalMessages += 1;

      // ✅ raw debug (first 200 chars)
      console.log(
        `📥 [${debugRef.current.totalMessages}] Proctor WS RAW:`,
        typeof event.data,
        String(event.data).slice(0, 200)
      );
      try {
        const data = JSON.parse(event.data);

        // ✅ show parsed debug in console (collapsed object)
        console.log("📦 Proctor WS JSON:", data);

        // 1) WebRTC signaling response
        if (data.type === "signal") {
          debugRef.current.signalMessages += 1;

          const targetPeer = peersRef.current[data.sender_id];

          console.log(
            `☎️ SIGNAL received. sender=${senderId} hasPeer=${!!targetPeer} hasSignal=${!!data.signal}`
          );
          if (targetPeer && data.signal) targetPeer.signal(data.signal);
            console.log("✅ SIGNAL forwarded into peer.signal()");
          } else {
            console.warn("⚠️ SIGNAL ignored (no peer or missing signal payload)");

          return;
        }

        // 2) AI Logs from backend
        if (data.student_id && (data.value || data.risk || data.status)) {
          debugRef.current.aiMessages += 1;

          const newLog = {
            ...data,
            id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2),
            value: data.value || data.status || "Unknown",
            risk: data.risk || "LOW",
            timestamp: new Date().toLocaleTimeString(),
          };

          console.log(
            `✅ AI LOG received from backend -> student=${newLog.student_id} risk=${newLog.risk} value=${newLog.value}`
          );
          setLogs((prev) => [newLog, ...prev].slice(0, 50));
        }

        // 3) Unknown messages
        debugRef.current.unknownMessages += 1;
        console.warn("ℹ️ Unknown WS payload (not signal / not AI log):", data);
      } catch (err) {
        debugRef.current.parseErrors += 1;
        console.error("❌ Proctor JSON parse error:", err);
      }

      // ✅ print counters every 5 messages
      if (debugRef.current.totalMessages % 5 === 0) {
        console.log("📊 Proctor WS Stats:", { ...debugRef.current });
      }
    };

    socket.onerror = (e) => {
      console.error("❌ Proctor WS Error", e);
    };

    socket.onclose = () => { if (isMounted) setIsConnected(false); };

    return () => {
      isMounted = false;
      try { socket.close(); } catch {}
      Object.values(peersRef.current).forEach((p) => p.destroy());

      peersRef.current = {};
      setActiveStreams({});
    };
  }, [WS_BASE]);

  const currentStatus = logs[0] || { value: "System Idle", risk: "LOW", student_id: null };

  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans text-slate-900 overflow-hidden relative">
      
      {/* --- Background Ambience --- */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] bg-indigo-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-blue-200/40 rounded-full blur-[120px]" />
      </div>

      <Navbar isConnected={isConnected} />

      <main className="relative z-10 pt-28 pb-8 px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8 max-w-[1800px] mx-auto w-full h-screen max-h-screen">
        
        {/* --- LEFT COLUMN: Live Controls & Status --- */}
        <motion.section 
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex flex-col gap-6 h-full overflow-hidden"
        >
          
          {/* 1. Status Card */}
          <div className="relative overflow-hidden rounded-3xl bg-white/70 backdrop-blur-xl border border-white/60 shadow-xl p-6 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/50 border border-white/60 shadow-sm">
                <Activity className="h-4 w-4 text-blue-600" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Live Assessment</span>
              </div>
              <div className={`h-3 w-3 rounded-full ${isConnected ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentStatus.id || "idle"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h2 className={`text-3xl font-black tracking-tight mb-1 ${currentStatus.risk === "HIGH" ? "text-rose-600" : "text-slate-800"}`}>
                  {currentStatus.value}
                </h2>
                <p className="text-sm font-medium text-slate-500 flex items-center gap-2">
                  <User className="h-3 w-3" />
                  {currentStatus.student_id || "Waiting for data stream..."}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Action Button */}
            <div className="mt-6">
              <button
                disabled={!currentStatus.student_id}
                onClick={() => startLiveFeed(currentStatus.student_id)}
                className={`w-full py-4 rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]
                  ${currentStatus.student_id 
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-500/25 hover:shadow-blue-500/40" 
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
              >
                <Video className="h-4 w-4" />
                {currentStatus.student_id ? `Inspect ${currentStatus.student_id}` : "No Active Subject"}
              </button>
            </div>

            {/* ✅ DEBUG PANEL */}
            <div className="mt-4 text-[11px] text-slate-500 font-mono bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div>WS Connected: {isConnected ? "YES" : "NO"}</div>
              <div>Total msgs: {debugRef.current.totalMessages}</div>
              <div>AI msgs: {debugRef.current.aiMessages}</div>
              <div>Signal msgs: {debugRef.current.signalMessages}</div>
              <div>Unknown msgs: {debugRef.current.unknownMessages}</div>
              <div>Parse errors: {debugRef.current.parseErrors}</div>
            </div>

            {/* ✅ DEBUG PANEL */}
            <div className="mt-4 text-[11px] text-slate-500 font-mono bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div>WS Connected: {isConnected ? "YES" : "NO"}</div>
              <div>Total msgs: {debugRef.current.totalMessages}</div>
              <div>AI msgs: {debugRef.current.aiMessages}</div>
              <div>Signal msgs: {debugRef.current.signalMessages}</div>
              <div>Unknown msgs: {debugRef.current.unknownMessages}</div>
              <div>Parse errors: {debugRef.current.parseErrors}</div>
            </div>
          </div>

          {/* 2. Live Feeds Container */}
          <div className="flex-1 bg-slate-900 rounded-3xl border border-slate-700/50 shadow-2xl overflow-hidden flex flex-col p-1">
            <div className="px-5 py-3 flex items-center justify-between border-b border-white/10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Signal className="h-3 w-3 text-emerald-400" /> Live Feeds
              </span>
              <span className="bg-white/10 text-white/60 px-2 py-0.5 rounded text-[10px] font-bold">
                {Object.keys(activeStreams).length} Active
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar-dark">
              {Object.keys(activeStreams).length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2 opacity-50">
                  <Video className="h-10 w-10 mb-2" />
                  <p className="text-xs font-medium">No active surveillance feeds</p>
                </div>
              )}

              {Object.entries(activeStreams).map(([id, stream]) => (
                <div key={id} className="relative rounded-2xl overflow-hidden border-2 border-indigo-500/30">
                  <div className="absolute top-2 left-2 bg-indigo-600 text-[8px] text-white px-2 py-0.5 rounded z-10 font-bold">
                    LIVE: {id}
                  </div>

                  <video
                    autoPlay
                    playsInline
                    ref={(el) => {
                      if (el) el.srcObject = stream;
                    }}
                    className="w-full h-auto bg-black"
                  />
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* --- RIGHT COLUMN: Audit Logs --- */}
        <motion.section 
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 shadow-xl flex flex-col overflow-hidden h-full"
        >
          {/* Logs Header */}
          <div className="px-6 py-5 border-b border-slate-200/60 bg-white/40 flex justify-between items-center backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                <History className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Real-time Audit Log</h3>
                <p className="text-[10px] font-medium text-slate-500">AI-detected anomalies</p>
              </div>
            </div>
            
            <button
              onClick={() => setLogs([])}
              className="group p-2 hover:bg-rose-50 rounded-lg transition-colors"
              title="Clear Logs"
            >
              <Trash2 className="h-4 w-4 text-slate-400 group-hover:text-rose-500 transition-colors" />
            </button>
          </div>

          {/* Logs List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <AnimatePresence initial={false}>
              {logs.map((log) => (
                <LogItem key={log.id} log={log} />
              ))}
            </AnimatePresence>
            
            {logs.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                <ShieldAlert className="h-12 w-12 mb-3 text-slate-300" />
                <p className="text-sm font-medium">System Secure</p>
                <p className="text-xs">No anomalies detected yet.</p>
              </div>
            )}
          </div>
        </motion.section>

      </main>
    </div>
  );
};

// --- Sub-component for individual log items ---
const LogItem = ({ log }) => {
  const isHighRisk = log.risk === "HIGH";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`relative p-4 rounded-2xl border transition-all hover:shadow-md group
        ${isHighRisk 
          ? "bg-rose-50/50 border-rose-100 hover:border-rose-200" 
          : "bg-white border-slate-100 hover:border-blue-100"}`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          {isHighRisk 
            ? <AlertTriangle className="h-4 w-4 text-rose-500" /> 
            : <CheckCircle2 className="h-4 w-4 text-slate-400" />}
          
          <span className={`text-xs font-bold uppercase tracking-wider ${isHighRisk ? "text-rose-600" : "text-slate-500"}`}>
            {isHighRisk ? "Violation Detected" : "Status Update"}
          </span>
        </div>
        <span className="text-[10px] font-mono font-medium text-slate-400">
          {log.timestamp}
        </span>
      </div>

      <div className="pl-6">
        <h4 className={`text-sm font-bold mb-1 ${isHighRisk ? "text-slate-900" : "text-slate-700"}`}>
          {log.value}
        </h4>
        <div className="flex items-center gap-2 mt-2">
          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold border border-slate-200">
            ID: {log.student_id}
          </span>
          {isHighRisk && (
             <span className="bg-rose-100 text-rose-600 px-2 py-0.5 rounded text-[10px] font-bold border border-rose-200">
               HIGH RISK
             </span>
          )}
        </div>
      </div>

      {log.snapshot && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          className="mt-3 ml-6 overflow-hidden rounded-lg border border-slate-200 shadow-sm w-48"
        >
          <img 
            src={`data:image/jpeg;base64,${log.snapshot}`} 
            alt="Evidence" 
            className="w-full h-auto object-cover"
          />
        </motion.div>
      )}
    </motion.div>
  );
};

export default Proctor;