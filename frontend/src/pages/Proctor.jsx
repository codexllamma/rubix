import React, { useEffect, useMemo, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Peer from "simple-peer/simplepeer.min.js";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Video,
  History,
  Trash2,
  User,
  AlertTriangle,
  CheckCircle2,
  Signal,
  Eye,
} from "lucide-react";

const LiveVideo = ({ stream }) => {
  const vRef = useRef(null);

  useEffect(() => {
    if (vRef.current && stream) {
      vRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={vRef}
      autoPlay
      playsInline
      muted
      className="w-full h-auto bg-black"
    />
  );
};

const Proctor = () => {
 

  const [isConnected, setIsConnected] = useState(false);

  // ✅ logs grouped per student
  const [logsByStudent, setLogsByStudent] = useState({}); 

  // ✅ quick student summary for cards
  const [students, setStudents] = useState({}); 

  // ✅ which student's logs to show
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  // ✅ P2P streams per student
  const [activeStreams, setActiveStreams] = useState({}); 

  const socketRef = useRef(null);
  const peersRef = useRef({}); // { [studentId]: Peer }
  const [livePeers, setLivePeers] = useState({}); // { [studentId]: true/false }

  const WS_BASE = import.meta.env.VITE_WS_HOST;
  const lastLogRef = useRef({});
  
  const debugRef = useRef({
    totalMessages: 0,
    signalMessages: 0,
    aiMessages: 0,
    unknownMessages: 0,
    parseErrors: 0,
  });

  // ✅ UPDATED DEDUCTION VALUES (Higher penalties to make the bar move visible)
  const DEDUCTIONS = {
    "phone": 0.20,      // 20% drop
    "multiple": 0.15,   // 15% drop
    "missing": 0.20,    // 20% drop (New)
    "gaze": 0.05,       // 5% drop
    "talking": 0.10,    // 10% drop
  };
const stopLiveFeed = (studentId) => {
  // ✅ update UI immediately FIRST
  setLivePeers((prev) => {
    const copy = { ...prev };
    delete copy[studentId];
    return copy;
  });

  setActiveStreams((prev) => {
    const copy = { ...prev };
    delete copy[studentId];
    return copy;
  });

  const peer = peersRef.current[studentId];
  if (peer) {
    try { peer.destroy(); } catch {}
    delete peersRef.current[studentId];
  }

  if (socketRef.current?.readyState === WebSocket.OPEN) {
    socketRef.current.send(JSON.stringify({ type: "stop_live", target_id: studentId }));
  }
};


const toggleLiveFeed = (studentId) => {
  

  if (!studentId) return;

  if (livePeers[studentId]) {
    stopLiveFeed(studentId);
  } else {
    startLiveFeed(studentId);
  }
};


  const startLiveFeed = (studentId) => {
  if (!studentId) return;

  console.log("🟡 startLiveFeed called with:", studentId);
  console.log("🟡 BEFORE setLivePeers livePeers:", livePeers);

  setLivePeers((prev) => {
    const next = { ...prev, [studentId]: true };
    console.log("✅ AFTER setLivePeers next:", next);
    return next;
  });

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

  peer._pc.addTransceiver("video", { direction: "recvonly" });
  peer._pc.addTransceiver("audio", { direction: "recvonly" });

  peer.on("connect", () => {
    console.log("🟢 WebRTC CONNECTED (Proctor)", studentId);
  });

  peer.on("signal", (signal) => {
    console.log("📤 Proctor SIGNAL:", signal.type);

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: "signal",
          target_id: studentId,
          signal,
        })
      );
    }
  });

  peer.on("track", (track, stream) => {
    console.log("🎥✅ PROCTOR GOT TRACK:", studentId, track.kind);

    setActiveStreams((prev) => ({
      ...prev,
      [studentId]: stream,
    }));
  });

  peer.on("stream", (stream) => {
    console.log("🎥✅ PROCTOR GOT STREAM:", studentId);

    setActiveStreams((prev) => ({
      ...prev,
      [studentId]: stream,
    }));
  });

  peer.on("close", () => {
    console.log(`🧹 Peer closed for ${studentId}`);

    setActiveStreams((prev) => {
      const copy = { ...prev };
      delete copy[studentId];
      return copy;
    });

    setLivePeers((prev) => {
      const copy = { ...prev };
      delete copy[studentId];
      return copy;
    });

    delete peersRef.current[studentId];
  });

  peer.on("error", (err) => console.error("❌ Peer error:", err));

  peersRef.current[studentId] = peer;
};

  const clearAllLogs = () => {
    lastLogRef.current = {};
    setLogsByStudent({});
    setStudents({});
    setSelectedStudentId(null);
  };

  useEffect(() => {
    let isMounted = true;

    if (!WS_BASE) {
      console.error("❌ Missing VITE_WS_HOST in .env");
      return;
    }

    const socket = new WebSocket(`${WS_BASE}/ws/proctor`);
    socketRef.current = socket;

    socket.onopen = () => {
      if (!isMounted) return;
      console.log("✅ Proctor WS Connected");
      setIsConnected(true);
    };
    socket.onmessage = (event) => {
      if (!isMounted) return;

      debugRef.current.totalMessages += 1;

      try {
        const data = JSON.parse(event.data);

        // ✅ SIGNAL handling
        if (data.type === "signal") {
          debugRef.current.signalMessages += 1;

          const senderId = data.sender_id;
          const targetPeer = peersRef.current[senderId];

          if (targetPeer && data.signal) {
            targetPeer.signal(data.signal);
          }
          return;
        }

        // ✅ AI LOG handling
        if (data.student_id && (data.value || data.risk || data.status)) {
          const studentId = data.student_id;
          const currentValue = data.value || data.status || "Unknown";
          
          if (lastLogRef.current[studentId] === currentValue) {
            return;
          }
          
          // Update the ref to the new value
          lastLogRef.current[studentId] = currentValue;
          debugRef.current.aiMessages += 1;
          
          const newLog = {
            ...data,
            id: crypto.randomUUID
              ? crypto.randomUUID()
              : Math.random().toString(36).slice(2),
            value: data.value || data.status || "Unknown",
            risk: data.risk || "LOW", 
            timestamp: new Date().toLocaleTimeString(),
          };

          // ✅ group logs by student
          setLogsByStudent((prev) => {
            const list = prev[studentId] || [];
            return {
              ...prev,
              [studentId]: [newLog, ...list].slice(0, 50),
            };
          });

          // ✅ update student card summary with Smart Scoring
          setStudents((prev) => {
            const old = prev[studentId] || { count: 0, score: 1 };
            
            const logLower = currentValue.toLowerCase();
            let deduction = 0;

            // ✅ FIXED LOGIC: Included 'missing', 'face', 'no face'
            if (logLower.includes("phone")) deduction = DEDUCTIONS["phone"];
            else if (logLower.includes("multiple")) deduction = DEDUCTIONS["multiple"];
            else if (logLower.includes("gaze")) deduction = DEDUCTIONS["gaze"];
            else if (logLower.includes("talking") || logLower.includes("voice")) deduction = DEDUCTIONS["talking"];
            else if (logLower.includes("missing") || logLower.includes("no face") || logLower.includes("unknown")) deduction = DEDUCTIONS["missing"];

            // Calculate new score (clamped between 0 and 1)
            const rawScore = (old.score ?? 1) - deduction;
            const newScore = Math.max(0, Math.min(1, rawScore));

            // Determine Risk Level based on new ranges
            let riskLevel = "LOW";
            if (newScore < 0.5) riskLevel = "HIGH";
            else if (newScore < 0.75) riskLevel = "MEDIUM";

            return {
              ...prev,
              [studentId]: {
                lastRisk: riskLevel,
                lastValue: newLog.value,
                lastSeen: newLog.timestamp,
                count: (old.count || 0) + 1,
                score: Number(newScore.toFixed(3)),
              },
            };
          });

          if (!selectedStudentId) {
            setSelectedStudentId(studentId);
          }

          return;
        }

        debugRef.current.unknownMessages += 1;
      } catch (err) {
        debugRef.current.parseErrors += 1;
        console.error("❌ Proctor parse error:", err);
      }
    };

    socket.onerror = (e) => console.error("❌ Proctor WS Error", e);

    socket.onclose = () => {
      if (isMounted) setIsConnected(false);
    };

    return () => {
      isMounted = false;

      try {
        socket.close();
      } catch {}

      Object.values(peersRef.current).forEach((p) => {
        try {
          p.destroy();
        } catch {}
      });

      peersRef.current = {};
      setActiveStreams({});
    };
  }, [WS_BASE, selectedStudentId]);

  const studentList = useMemo(() => {
    const ids = Object.keys(students);

    // sort: HIGH risk first, then MEDIUM, then LOW, then most recent count
    return ids.sort((a, b) => {
      const riskOrder = { "HIGH": 3, "MEDIUM": 2, "LOW": 1 };
      const riskA = riskOrder[students[a]?.lastRisk] || 0;
      const riskB = riskOrder[students[b]?.lastRisk] || 0;
      
      if (riskA !== riskB) return riskB - riskA;
      return (students[b]?.count || 0) - (students[a]?.count || 0);
    });
  }, [students]);

  const selectedLogs = selectedStudentId ? logsByStudent[selectedStudentId] || [] : [];

  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans text-slate-900 overflow-hidden relative">
      <Navbar isConnected={isConnected} />

      <main className="pt-28 pb-8 px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-[450px_1fr] gap-8 max-w-[1800px] mx-auto w-full">
        {/* LEFT: Student Containers */}
        <section className="flex flex-col gap-6">
          {/* Connection */}
          <div className="rounded-2xl bg-white/70 backdrop-blur-xl border border-white/60 shadow-xl p-5">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-600" />
                <p className="text-xs font-black uppercase tracking-widest text-slate-500">
                  Proctor Control Panel
                </p>
              </div>

              <div
                className={`text-[10px] px-2 py-1 rounded-full font-bold border ${
                  isConnected
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-red-50 text-red-700 border-red-200"
                }`}
              >
                {isConnected ? "CONNECTED" : "DISCONNECTED"}
              </div>
            </div>

            <div className="mt-3 flex justify-between items-center">
              <p className="text-sm font-bold text-slate-800">
                Active Students: {studentList.length}
              </p>

              <button
                onClick={clearAllLogs}
                className="text-xs font-bold text-slate-400 hover:text-rose-500 flex items-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Clear All
              </button>
            </div>
          </div>

          {/* Student Cards */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {studentList.length === 0 && (
              <div className="rounded-2xl bg-white/70 border border-white/60 shadow p-6 text-center text-slate-500 text-sm">
                Waiting for students to stream...
              </div>
            )}

            {studentList.map((sid) => {
              const s = students[sid];
              const isSelected = sid === selectedStudentId;
              const currentScore = s?.score ?? 1;
              const scorePercent = Math.round(currentScore * 100);
              const isLive = !!livePeers[sid];
              // 🎨 Determine Colors and Labels based on Trust % Ranges
              let riskLabel = "LOW RISK";
              let riskBg = "bg-emerald-50";
              let riskText = "text-emerald-700";
              let riskBorder = "border-emerald-200";
              let barColor = "bg-emerald-500";
              let scoreTextColor = "text-emerald-600";

              if (scorePercent < 50) {
                // High Risk (0-49)
                riskLabel = "HIGH RISK";
                riskBg = "bg-rose-50";
                riskText = "text-rose-700";
                riskBorder = "border-rose-200";
                barColor = "bg-rose-500";
                scoreTextColor = "text-rose-600";
              } else if (scorePercent < 75) {
                // Medium Risk (50-74)
                riskLabel = "MEDIUM RISK";
                riskBg = "bg-amber-50";
                riskText = "text-amber-700";
                riskBorder = "border-amber-200";
                barColor = "bg-amber-500";
                scoreTextColor = "text-amber-600";
              }

              return (
                <div
                  key={sid}
                  className={`rounded-2xl border shadow-sm p-5 bg-white/70 backdrop-blur-xl transition-all ${
                    isSelected
                      ? "border-indigo-300 ring-2 ring-indigo-200"
                      : "border-white/60 hover:border-indigo-200"
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-slate-500" />
                        <p className="font-black text-slate-800 text-sm">{sid}</p>
                      </div>

                      {/* Updated Trust Score UI */}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-2 w-16 bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-500 ${barColor}`} 
                            style={{ width: `${scorePercent}%` }}
                          />
                        </div>
                        <span className={`text-xs font-black ${scoreTextColor}`}>
                          {scorePercent}% Trust
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-2">
                        Last Seen: <span className="font-bold">{s?.lastSeen || "-"}</span>
                      </p>

                      <p className="text-xs text-slate-500 mt-1">
                        Last Status:{" "}
                        <span className="font-bold text-slate-700">
                          {s?.lastValue || "—"}
                        </span>
                      </p>
                    </div>

                    <div
                      className={`text-[10px] font-black px-2 py-1 rounded-full border ${riskBg} ${riskText} ${riskBorder}`}
                    >
                      {riskLabel}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setSelectedStudentId(sid)}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      Logs ({s?.count || 0})
                    </button>

                    <button
  onClick={() => toggleLiveFeed(sid)}
  
  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 ${
    isLive ? "bg-slate-900 hover:bg-slate-800 text-white" : "bg-indigo-600 hover:bg-indigo-700 text-white"
  }`}
>
  <Video className="h-4 w-4" />
  {isLive ? "Stop Monitoring" : "Monitor Live"}
</button>


                    <button
                      onClick={() => clearStudentLogs(sid)}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Clear
                    </button>
                  </div>

                  {/* Live stream preview if active */}
                  {activeStreams[sid] && (
                  <div className="mt-4 rounded-xl overflow-hidden border border-indigo-200">
                    <LiveVideo stream={activeStreams[sid]} />
                  </div>
                )}

                </div>
              );
            })}
          </div>
        </section>

        {/* RIGHT: Selected Student Logs */}
        <section className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 shadow-xl flex flex-col overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200/60 bg-white/40 flex justify-between items-center backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                <History className="h-4 w-4" />
              </div>

              <div>
                <h3 className="font-bold text-slate-800 text-sm">
                  Audit Logs {selectedStudentId ? `• ${selectedStudentId}` : ""}
                </h3>
                <p className="text-[10px] font-medium text-slate-500">
                  Click a student to view logs
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {!selectedStudentId && (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                <Signal className="h-12 w-12 mb-3 text-slate-300" />
                <p className="text-sm font-medium">No student selected</p>
                <p className="text-xs">Pick a student container on the left.</p>
              </div>
            )}

            <AnimatePresence initial={false}>
              {selectedLogs.map((log) => (
                <LogItem key={log.id} log={log} />
              ))}
            </AnimatePresence>

            {selectedStudentId && selectedLogs.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                <Activity className="h-12 w-12 mb-3 text-slate-300" />
                <p className="text-sm font-medium">No logs yet</p>
                <p className="text-xs">Waiting for anomalies...</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

const LogItem = ({ log }) => {
  // ✅ FIXED LOGIC: Added 'missing', 'face', 'gaze' to high risk red list
  const val = log.value.toLowerCase();
  const isHighRisk = val.includes("phone") || 
                     val.includes("multiple") || 
                     val.includes("talking") ||
                     val.includes("missing") ||
                     val.includes("no face") ||
                     val.includes("gaze");

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`relative p-4 rounded-2xl border transition-all hover:shadow-md group
        ${
          isHighRisk
            ? "bg-rose-50/50 border-rose-100 hover:border-rose-200"
            : "bg-white border-slate-100 hover:border-blue-100"
        }`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          {isHighRisk ? (
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-slate-400" />
          )}

          <span
            className={`text-xs font-bold uppercase tracking-wider ${
              isHighRisk ? "text-rose-600" : "text-slate-500"
            }`}
          >
            {isHighRisk ? "Violation Detected" : "Activity Log"}
          </span>
        </div>

        <span className="text-[10px] font-mono font-medium text-slate-400">{log.timestamp}</span>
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
              FLAGGED
            </span>
          )}
        </div>
      </div>

      {log.snapshot && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          className="mt-3 ml-6 overflow-hidden rounded-lg border border-slate-200 shadow-sm w-56"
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