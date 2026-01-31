import React, { useEffect, useMemo, useRef, useState } from "react";
import Navbar from "../components/Navbar"; 
import Peer from "simple-peer/simplepeer.min.js";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Video,
  Trash2,
  User,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Wifi,
  WifiOff,
  Maximize2
} from "lucide-react";

// --- Components ---

const LiveVideo = ({ stream }) => {
  const vRef = useRef(null);

  useEffect(() => {
    if (vRef.current && stream) {
      vRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative w-full h-full bg-slate-900 rounded-2xl overflow-hidden shadow-inner">
      <video
        ref={vRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover opacity-90"
      />
      <div className="absolute top-2 right-2 px-2 py-1 bg-red-500/80 backdrop-blur-md rounded-lg flex items-center gap-1.5">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
        </span>
        <span className="text-[10px] font-bold text-white tracking-widest uppercase">Live</span>
      </div>
    </div>
  );
};

const Proctor = () => {
  // ---------------------------------------------------------------------------
  // STATE & REFS
  // ---------------------------------------------------------------------------
  const [isConnected, setIsConnected] = useState(false);
  const [logsByStudent, setLogsByStudent] = useState({}); 
  const [students, setStudents] = useState({}); 
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [activeStreams, setActiveStreams] = useState({}); 
  
  const socketRef = useRef(null);
  const peersRef = useRef({}); 
  const [livePeers, setLivePeers] = useState({}); 

  const WS_BASE = import.meta.env.VITE_WS_HOST;
  const lastLogRef = useRef({}); // Prevents duplicate log spam
  
  // ---------------------------------------------------------------------------
  // WEBRTC & SIGNALING LOGIC
  // ---------------------------------------------------------------------------

  const stopLiveFeed = (studentId) => {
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

    // Inform backend/student to stop sending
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

    setLivePeers((prev) => ({ ...prev, [studentId]: true }));

    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    if (peersRef.current[studentId]) {
      return; // Already active
    }

    const peer = new Peer({
      initiator: true,
      trickle: false,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
    });

    peer._pc.addTransceiver("video", { direction: "recvonly" });
    peer._pc.addTransceiver("audio", { direction: "recvonly" });

    peer.on("signal", (signal) => {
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

    peer.on("stream", (stream) => {
      setActiveStreams((prev) => ({
        ...prev,
        [studentId]: stream,
      }));
    });

    peer.on("close", () => {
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

    peersRef.current[studentId] = peer;
  };

  // ---------------------------------------------------------------------------
  // DATA MANAGEMENT
  // ---------------------------------------------------------------------------

  const clearAllLogs = () => {
    lastLogRef.current = {};
    setLogsByStudent({});
    setStudents({});
    setSelectedStudentId(null);
  };

  const clearStudentLogs = (sid) => {
    setLogsByStudent(prev => {
        const copy = {...prev};
        delete copy[sid];
        return copy;
    });
    setStudents(prev => {
        const copy = {...prev};
        delete copy[sid];
        return copy;
    });
    if(selectedStudentId === sid) setSelectedStudentId(null);
  }

  // ---------------------------------------------------------------------------
  // WEBSOCKET HANDLER
  // ---------------------------------------------------------------------------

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

      try {
        const data = JSON.parse(event.data);

        // 1. Handle Signaling (WebRTC)
        if (data.type === "signal") {
          const senderId = data.sender_id;
          const targetPeer = peersRef.current[senderId];
          if (targetPeer && data.signal) {
            targetPeer.signal(data.signal);
          }
          return;
        }

        // 2. Handle AI Logs & Trust Score
        // Python sends: { student_id, value, risk, snapshot }
        if (data.student_id && data.value) {
          const studentId = data.student_id;
          const messageText = data.value;

          // Prevent Duplicate Logs (spam throttling from frontend side)
          if (lastLogRef.current[studentId] === messageText && data.risk !== "HIGH") {
             // We allow repeats if it's HIGH risk to emphasize urgency, 
             // otherwise throttle identical consecutive messages
             return; 
          }
          lastLogRef.current[studentId] = messageText;
          
          const newLog = {
            id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2),
            value: messageText,
            risk: data.risk || "LOW",
            snapshot: data.snapshot || null,
            timestamp: new Date().toLocaleTimeString(),
          };

          setLogsByStudent((prev) => {
            const list = prev[studentId] || [];
            // Keep last 50 logs per student
            return {
              ...prev,
              [studentId]: [newLog, ...list].slice(0, 50),
            };
          });

          // --- TRUST SCORE ALGORITHM (Matches Python Logic) ---
          setStudents((prev) => {
            const old = prev[studentId] || { count: 0, score: 1 };
            const logLower = messageText.toLowerCase();
            let deduction = 0;

            // Align these checks with main.py "msg" fields
            if (logLower.includes("phone")) {
              deduction = 0.25; // 25% Penalty for Phone
            } 
            else if (logLower.includes("missing") || logLower.includes("candidate missing")) {
                deduction = 0.15; // 15% Penalty for Missing
            } 
            else if (logLower.includes("multiple") || logLower.includes("multiple faces")) {
                deduction = 0.10; // 10% Penalty for Multiple People
            } 
            else if (logLower.includes("talking")) {
                deduction = 0.05; // 5% Penalty for Talking
            }
            else if (logLower.includes("looking away")) {
                deduction = 0.05; // 5% Penalty for Looking Away
            }
            else if (logLower.includes("violation")) {
                deduction = 0.10; // Generic Tab/Window violation
            }

            const currentScore = old.score !== undefined ? old.score : 1.0;
            const newScore = Math.max(0, currentScore - deduction);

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

          // Auto-select first student if none selected
          if (!selectedStudentId) {
            setSelectedStudentId(studentId);
          }
        }

      } catch (err) {
        console.error("Proctor parse error:", err);
      }
    };

    socket.onclose = () => {
      if (isMounted) setIsConnected(false);
    };

    return () => {
      isMounted = false;
      try { socket.close(); } catch {}
      Object.values(peersRef.current).forEach((p) => {
        try { p.destroy(); } catch {}
      });
    };
  }, [WS_BASE, selectedStudentId]);

  // ---------------------------------------------------------------------------
  // SORTING & DERIVED STATE
  // ---------------------------------------------------------------------------

  const studentList = useMemo(() => {
    const ids = Object.keys(students);
    return ids.sort((a, b) => {
      const sA = students[a];
      const sB = students[b];
      
      // Sort by Risk (HIGH first)
      const rA = sA?.lastRisk === "HIGH" ? 1 : 0;
      const rB = sB?.lastRisk === "HIGH" ? 1 : 0;
      if (rA !== rB) return rB - rA;

      // Then by lowest score
      return (sA?.score || 1) - (sB?.score || 1);
    });
  }, [students]);

  const selectedLogs = selectedStudentId ? logsByStudent[selectedStudentId] || [] : [];

  // ---------------------------------------------------------------------------
  // UI RENDER
  // ---------------------------------------------------------------------------

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden font-sans relative">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[800px] h-[800px] bg-blue-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-200/40 rounded-full blur-[120px]" />
      </div>

      <Navbar isConnected={isConnected} />

      <main className="relative z-10 flex-1 pt-24 pb-6 px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8 max-w-[1920px] mx-auto w-full h-full">
        
        {/* --- LEFT PANEL: LIST --- */}
        <section className="flex flex-col gap-6 h-full overflow-hidden">
          
          {/* Header */}
          <div className="shrink-0 bg-white/70 backdrop-blur-2xl rounded-[2rem] border border-white/50 shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h2 className="text-xl font-black text-slate-800 tracking-tight">Proctor AI</h2>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Live Monitoring</p>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${
                    isConnected 
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/50" 
                    : "bg-rose-50 text-rose-700 border-rose-200/50"
                }`}>
                    {isConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
                    <span className="text-[10px] font-bold tracking-widest uppercase">{isConnected ? "Online" : "Offline"}</span>
                </div>
            </div>

            <div className="flex items-center justify-between mt-2">
                <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-800">{studentList.length}</span>
                    <span className="text-sm font-bold text-slate-400">active students</span>
                </div>
                <button
                    onClick={clearAllLogs}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                    title="Clear All Data"
                >
                    <Trash2 className="h-5 w-5" />
                </button>
            </div>
          </div>

          {/* Student List */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-4 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
             <AnimatePresence>
                {studentList.length === 0 && (
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="h-40 rounded-[2rem] border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 gap-2"
                    >
                        <User className="h-8 w-8 opacity-50" />
                        <span className="text-sm font-semibold">Waiting for candidates...</span>
                    </motion.div>
                )}

                {studentList.map((sid) => {
                    const s = students[sid];
                    const isSelected = sid === selectedStudentId;
                    const highRisk = s?.lastRisk === "HIGH";
                    const isLive = !!livePeers[sid];
                    const score = s?.score ?? 1;
                    const scorePercent = Math.round(score * 100);
                    
                    // Dynamic Colors
                    let scoreColor = "bg-emerald-500";
                    if (score < 0.85) scoreColor = "bg-amber-500";
                    if (score < 0.6) scoreColor = "bg-rose-500";

                    return (
                        <motion.div
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            key={sid}
                            onClick={() => setSelectedStudentId(sid)}
                            className={`group relative p-5 rounded-[1.8rem] border transition-all duration-300 cursor-pointer overflow-hidden
                                ${isSelected 
                                    ? "bg-white/90 shadow-xl border-indigo-300 ring-2 ring-indigo-100 ring-offset-2 ring-offset-[#F3F4F6]" 
                                    : "bg-white/60 hover:bg-white/80 border-white/60 hover:border-indigo-100 shadow-sm"
                                }
                            `}
                        >
                            {/* Card Header */}
                            <div className="flex justify-between items-start mb-3 relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className={`h-10 w-10 rounded-2xl flex items-center justify-center text-lg font-bold shadow-sm transition-colors
                                        ${highRisk ? "bg-rose-100 text-rose-600" : "bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600"}`}>
                                        <User className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-sm">{sid}</h4>
                                        <p className="text-[10px] font-semibold text-slate-400">Last: {s?.lastSeen}</p>
                                    </div>
                                </div>
                                
                                {highRisk && (
                                    <div className="animate-pulse bg-rose-500 text-white p-1.5 rounded-lg shadow-lg shadow-rose-500/30">
                                        <AlertTriangle className="h-4 w-4" />
                                    </div>
                                )}
                            </div>

                            {/* Trust Score */}
                            <div className="mb-4 relative z-10">
                                <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1.5">
                                    <span>Trust Score</span>
                                    <span className={score < 0.6 ? "text-rose-600" : "text-emerald-600"}>{scorePercent}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <motion.div 
                                        initial={{ width: "100%" }}
                                        animate={{ width: `${scorePercent}%` }}
                                        className={`h-full rounded-full ${scoreColor} transition-all duration-700 ease-out`}
                                    />
                                </div>
                            </div>

                            {/* Live Video Area */}
                            <AnimatePresence>
                                {activeStreams[sid] && (
                                    <motion.div 
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="mb-4 rounded-2xl overflow-hidden ring-1 ring-slate-900/5 relative z-10"
                                    >
                                        <div className="aspect-video">
                                            <LiveVideo stream={activeStreams[sid]} />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Actions */}
                            <div className="flex gap-2 relative z-10">
                                <button
                                    onClick={(e) => { e.stopPropagation(); toggleLiveFeed(sid); }}
                                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all
                                        ${isLive 
                                            ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20" 
                                            : "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 hover:scale-[1.02]"
                                        }`}
                                >
                                    {isLive ? <WifiOff className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
                                    {isLive ? "Stop" : "Monitor"}
                                </button>
                                
                                <button 
                                    onClick={(e) => { e.stopPropagation(); clearStudentLogs(sid); }}
                                    className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 transition-all"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </motion.div>
                    );
                })}
             </AnimatePresence>
          </div>
        </section>

        {/* --- RIGHT PANEL: DETAILED LOGS --- */}
        <section className="h-full flex flex-col bg-white/60 backdrop-blur-2xl rounded-[2.5rem] border border-white/50 shadow-xl overflow-hidden relative">
             
             {/* Logs Header */}
             <div className="px-8 py-6 border-b border-slate-200/50 bg-white/40 backdrop-blur-md z-20 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner">
                        <Activity className="h-6 w-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-slate-800">
                            {selectedStudentId ? "Audit Trail" : "Select a Candidate"}
                        </h2>
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                           {selectedStudentId ? (
                               <>
                                <span className="px-2 py-0.5 bg-slate-200 rounded text-slate-700">{selectedStudentId}</span>
                                <span>• Live Updates</span>
                               </>
                           ) : (
                               <span>Real-time anomaly detection log</span>
                           )}
                        </div>
                    </div>
                </div>
                
                {selectedStudentId && (
                     <div className="flex items-center gap-2">
                        <span className="px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-100">
                            {logsByStudent[selectedStudentId]?.length || 0} Events
                        </span>
                     </div>
                )}
             </div>

             {/* Logs Content */}
             <div className="flex-1 overflow-y-auto p-8 space-y-4 scrollbar-thin scrollbar-thumb-indigo-100">
                {!selectedStudentId && (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                        <div className="h-24 w-24 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                            <Maximize2 className="h-10 w-10 text-slate-300" />
                        </div>
                        <p className="text-lg font-bold text-slate-500">No Student Selected</p>
                        <p className="text-sm font-medium">Select a student from the sidebar to view detailed logs.</p>
                    </div>
                )}

                <AnimatePresence mode="popLayout">
                    {selectedLogs.map((log) => (
                        <LogItem key={log.id} log={log} />
                    ))}
                </AnimatePresence>

                {selectedStudentId && selectedLogs.length === 0 && (
                     <div className="h-full flex flex-col items-center justify-center">
                        <div className="h-20 w-20 rounded-full bg-emerald-50 text-emerald-300 flex items-center justify-center mb-4 animate-pulse">
                            <ShieldAlert className="h-10 w-10" />
                        </div>
                        <p className="text-slate-500 font-bold">No anomalies detected yet.</p>
                        <p className="text-slate-400 text-xs mt-1">System is actively monitoring...</p>
                     </div>
                )}
             </div>
        </section>

      </main>
    </div>
  );
};

// --- Sub-Component: Log Item ---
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
      whileHover={{ scale: 1.01 }}
      className={`relative p-5 rounded-3xl border transition-all duration-300 group
        ${
          isHighRisk
            ? "bg-rose-50/80 border-rose-100 shadow-sm shadow-rose-100"
            : "bg-white/60 border-slate-100 hover:bg-white/90 hover:shadow-md"
        }`}
    >
      <div className="flex gap-4">
          {/* Icon Column */}
          <div className="shrink-0">
             <div className={`h-10 w-10 rounded-full flex items-center justify-center border
                 ${isHighRisk 
                    ? "bg-rose-100 border-rose-200 text-rose-600" 
                    : "bg-white border-slate-200 text-slate-400"}`}>
                 {isHighRisk ? <AlertTriangle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
             </div>
          </div>

          {/* Content Column */}
          <div className="flex-1">
             <div className="flex justify-between items-center mb-1">
                <span className={`text-[10px] font-extrabold uppercase tracking-widest
                    ${isHighRisk ? "text-rose-600" : "text-slate-400"}`}>
                    {isHighRisk ? "Violation Detected" : "Status Update"}
                </span>
                <span className="text-xs font-bold text-slate-400 font-mono">{log.timestamp}</span>
             </div>
             
             <h3 className={`text-base font-bold leading-tight ${isHighRisk ? "text-slate-800" : "text-slate-600"}`}>
                {log.value}
             </h3>

             {/* Snapshot Area */}
             {log.snapshot && (
                <motion.div
                    initial={{ height: 0, opacity: 0, marginTop: 0 }}
                    animate={{ height: "auto", opacity: 1, marginTop: 12 }}
                    className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm max-w-sm"
                >
                    <img
                        src={`data:image/jpeg;base64,${log.snapshot}`}
                        alt="Evidence"
                        className="w-full h-auto object-cover"
                    />
                    <div className="bg-slate-50 px-3 py-1.5 border-t border-slate-100 text-[10px] font-bold text-slate-500 uppercase flex justify-between">
                        <span>Captured Frame</span>
                        <span>Evidence ID: #{log.id.slice(0,4)}</span>
                    </div>
                </motion.div>
             )}
          </div>
      </div>
    </motion.div>
  );
};

export default Proctor;import React, { useEffect, useMemo, useRef, useState } from "react";
import Navbar from "../components/Navbar"; 
import Peer from "simple-peer/simplepeer.min.js";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Video,
  Trash2,
  User,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Wifi,
  WifiOff,
  Maximize2
} from "lucide-react";

// --- Components ---

const LiveVideo = ({ stream }) => {
  const vRef = useRef(null);

  useEffect(() => {
    if (vRef.current && stream) {
      vRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative w-full h-full bg-slate-900 rounded-2xl overflow-hidden shadow-inner">
      <video
        ref={vRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover opacity-90"
      />
      <div className="absolute top-2 right-2 px-2 py-1 bg-red-500/80 backdrop-blur-md rounded-lg flex items-center gap-1.5">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
        </span>
        <span className="text-[10px] font-bold text-white tracking-widest uppercase">Live</span>
      </div>
    </div>
  );
};

const Proctor = () => {
  // ---------------------------------------------------------------------------
  // STATE & REFS
  // ---------------------------------------------------------------------------
  const [isConnected, setIsConnected] = useState(false);
  const [logsByStudent, setLogsByStudent] = useState({}); 
  const [students, setStudents] = useState({}); 
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [activeStreams, setActiveStreams] = useState({}); 
  
  const socketRef = useRef(null);
  const peersRef = useRef({}); 
  const [livePeers, setLivePeers] = useState({}); 

  const WS_BASE = import.meta.env.VITE_WS_HOST;
  const lastLogRef = useRef({}); // Prevents duplicate log spam
  
  // ---------------------------------------------------------------------------
  // WEBRTC & SIGNALING LOGIC
  // ---------------------------------------------------------------------------

  const stopLiveFeed = (studentId) => {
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

    // Inform backend/student to stop sending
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

    setLivePeers((prev) => ({ ...prev, [studentId]: true }));

    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    if (peersRef.current[studentId]) {
      return; // Already active
    }

    const peer = new Peer({
      initiator: true,
      trickle: false,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
    });

    peer._pc.addTransceiver("video", { direction: "recvonly" });
    peer._pc.addTransceiver("audio", { direction: "recvonly" });

    peer.on("signal", (signal) => {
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

    peer.on("stream", (stream) => {
      setActiveStreams((prev) => ({
        ...prev,
        [studentId]: stream,
      }));
    });

    peer.on("close", () => {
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

    peersRef.current[studentId] = peer;
  };

  // ---------------------------------------------------------------------------
  // DATA MANAGEMENT
  // ---------------------------------------------------------------------------

  const clearAllLogs = () => {
    lastLogRef.current = {};
    setLogsByStudent({});
    setStudents({});
    setSelectedStudentId(null);
  };

  const clearStudentLogs = (sid) => {
    setLogsByStudent(prev => {
        const copy = {...prev};
        delete copy[sid];
        return copy;
    });
    setStudents(prev => {
        const copy = {...prev};
        delete copy[sid];
        return copy;
    });
    if(selectedStudentId === sid) setSelectedStudentId(null);
  }

  // ---------------------------------------------------------------------------
  // WEBSOCKET HANDLER
  // ---------------------------------------------------------------------------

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

      try {
        const data = JSON.parse(event.data);

        // 1. Handle Signaling (WebRTC)
        if (data.type === "signal") {
          const senderId = data.sender_id;
          const targetPeer = peersRef.current[senderId];
          if (targetPeer && data.signal) {
            targetPeer.signal(data.signal);
          }
          return;
        }

        // 2. Handle AI Logs & Trust Score
        // Python sends: { student_id, value, risk, snapshot }
        if (data.student_id && data.value) {
          const studentId = data.student_id;
          const messageText = data.value;

          // Prevent Duplicate Logs (spam throttling from frontend side)
          if (lastLogRef.current[studentId] === messageText && data.risk !== "HIGH") {
             // We allow repeats if it's HIGH risk to emphasize urgency, 
             // otherwise throttle identical consecutive messages
             return; 
          }
          lastLogRef.current[studentId] = messageText;
          
          const newLog = {
            id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2),
            value: messageText,
            risk: data.risk || "LOW",
            snapshot: data.snapshot || null,
            timestamp: new Date().toLocaleTimeString(),
          };

          setLogsByStudent((prev) => {
            const list = prev[studentId] || [];
            // Keep last 50 logs per student
            return {
              ...prev,
              [studentId]: [newLog, ...list].slice(0, 50),
            };
          });

          // --- TRUST SCORE ALGORITHM (Matches Python Logic) ---
          setStudents((prev) => {
            const old = prev[studentId] || { count: 0, score: 1 };
            const logLower = messageText.toLowerCase();
            let deduction = 0;

            // Align these checks with main.py "msg" fields
            if (logLower.includes("phone")) {
              deduction = 0.25; // 25% Penalty for Phone
            } 
            else if (logLower.includes("missing") || logLower.includes("candidate missing")) {
                deduction = 0.15; // 15% Penalty for Missing
            } 
            else if (logLower.includes("multiple") || logLower.includes("multiple faces")) {
                deduction = 0.10; // 10% Penalty for Multiple People
            } 
            else if (logLower.includes("talking")) {
                deduction = 0.05; // 5% Penalty for Talking
            }
            else if (logLower.includes("looking away")) {
                deduction = 0.05; // 5% Penalty for Looking Away
            }
            else if (logLower.includes("violation")) {
                deduction = 0.10; // Generic Tab/Window violation
            }

            const currentScore = old.score !== undefined ? old.score : 1.0;
            const newScore = Math.max(0, currentScore - deduction);

            return {
              ...prev,
              [studentId]: {
                lastRisk: newLog.risk,
                lastValue: newLog.value,
                lastSeen: newLog.timestamp,
                count: (old.count || 0) + 1,
                score: Number(newScore.toFixed(3)), 
              },
            };
          });

          // Auto-select first student if none selected
          if (!selectedStudentId) {
            setSelectedStudentId(studentId);
          }
        }

      } catch (err) {
        console.error("Proctor parse error:", err);
      }
    };

    socket.onclose = () => {
      if (isMounted) setIsConnected(false);
    };

    return () => {
      isMounted = false;
      try { socket.close(); } catch {}
      Object.values(peersRef.current).forEach((p) => {
        try { p.destroy(); } catch {}
      });
    };
  }, [WS_BASE, selectedStudentId]);

  // ---------------------------------------------------------------------------
  // SORTING & DERIVED STATE
  // ---------------------------------------------------------------------------

  const studentList = useMemo(() => {
    const ids = Object.keys(students);
    return ids.sort((a, b) => {
      const sA = students[a];
      const sB = students[b];
      
      // Sort by Risk (HIGH first)
      const rA = sA?.lastRisk === "HIGH" ? 1 : 0;
      const rB = sB?.lastRisk === "HIGH" ? 1 : 0;
      if (rA !== rB) return rB - rA;

      // Then by lowest score
      return (sA?.score || 1) - (sB?.score || 1);
    });
  }, [students]);

  const selectedLogs = selectedStudentId ? logsByStudent[selectedStudentId] || [] : [];

  // ---------------------------------------------------------------------------
  // UI RENDER
  // ---------------------------------------------------------------------------

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden font-sans relative">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[800px] h-[800px] bg-blue-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-200/40 rounded-full blur-[120px]" />
      </div>

      <Navbar isConnected={isConnected} />

      <main className="relative z-10 flex-1 pt-24 pb-6 px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8 max-w-[1920px] mx-auto w-full h-full">
        
        {/* --- LEFT PANEL: LIST --- */}
        <section className="flex flex-col gap-6 h-full overflow-hidden">
          
          {/* Header */}
          <div className="shrink-0 bg-white/70 backdrop-blur-2xl rounded-[2rem] border border-white/50 shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h2 className="text-xl font-black text-slate-800 tracking-tight">Proctor AI</h2>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Live Monitoring</p>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${
                    isConnected 
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/50" 
                    : "bg-rose-50 text-rose-700 border-rose-200/50"
                }`}>
                    {isConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
                    <span className="text-[10px] font-bold tracking-widest uppercase">{isConnected ? "Online" : "Offline"}</span>
                </div>
            </div>

            <div className="flex items-center justify-between mt-2">
                <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-800">{studentList.length}</span>
                    <span className="text-sm font-bold text-slate-400">active students</span>
                </div>
                <button
                    onClick={clearAllLogs}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                    title="Clear All Data"
                >
                    <Trash2 className="h-5 w-5" />
                </button>
            </div>
          </div>

          {/* Student List */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-4 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
             <AnimatePresence>
                {studentList.length === 0 && (
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="h-40 rounded-[2rem] border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 gap-2"
                    >
                        <User className="h-8 w-8 opacity-50" />
                        <span className="text-sm font-semibold">Waiting for candidates...</span>
                    </motion.div>
                )}

                {studentList.map((sid) => {
                    const s = students[sid];
                    const isSelected = sid === selectedStudentId;
                    const highRisk = s?.lastRisk === "HIGH";
                    const isLive = !!livePeers[sid];
                    const score = s?.score ?? 1;
                    const scorePercent = Math.round(score * 100);
                    
                    // Dynamic Colors
                    let scoreColor = "bg-emerald-500";
                    if (score < 0.85) scoreColor = "bg-amber-500";
                    if (score < 0.6) scoreColor = "bg-rose-500";

                    return (
                        <motion.div
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            key={sid}
                            onClick={() => setSelectedStudentId(sid)}
                            className={`group relative p-5 rounded-[1.8rem] border transition-all duration-300 cursor-pointer overflow-hidden
                                ${isSelected 
                                    ? "bg-white/90 shadow-xl border-indigo-300 ring-2 ring-indigo-100 ring-offset-2 ring-offset-[#F3F4F6]" 
                                    : "bg-white/60 hover:bg-white/80 border-white/60 hover:border-indigo-100 shadow-sm"
                                }
                            `}
                        >
                            {/* Card Header */}
                            <div className="flex justify-between items-start mb-3 relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className={`h-10 w-10 rounded-2xl flex items-center justify-center text-lg font-bold shadow-sm transition-colors
                                        ${highRisk ? "bg-rose-100 text-rose-600" : "bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600"}`}>
                                        <User className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-sm">{sid}</h4>
                                        <p className="text-[10px] font-semibold text-slate-400">Last: {s?.lastSeen}</p>
                                    </div>
                                </div>
                                
                                {highRisk && (
                                    <div className="animate-pulse bg-rose-500 text-white p-1.5 rounded-lg shadow-lg shadow-rose-500/30">
                                        <AlertTriangle className="h-4 w-4" />
                                    </div>
                                )}
                            </div>

                            {/* Trust Score */}
                            <div className="mb-4 relative z-10">
                                <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1.5">
                                    <span>Trust Score</span>
                                    <span className={score < 0.6 ? "text-rose-600" : "text-emerald-600"}>{scorePercent}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <motion.div 
                                        initial={{ width: "100%" }}
                                        animate={{ width: `${scorePercent}%` }}
                                        className={`h-full rounded-full ${scoreColor} transition-all duration-700 ease-out`}
                                    />
                                </div>
                            </div>

                            {/* Live Video Area */}
                            <AnimatePresence>
                                {activeStreams[sid] && (
                                    <motion.div 
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="mb-4 rounded-2xl overflow-hidden ring-1 ring-slate-900/5 relative z-10"
                                    >
                                        <div className="aspect-video">
                                            <LiveVideo stream={activeStreams[sid]} />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Actions */}
                            <div className="flex gap-2 relative z-10">
                                <button
                                    onClick={(e) => { e.stopPropagation(); toggleLiveFeed(sid); }}
                                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all
                                        ${isLive 
                                            ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20" 
                                            : "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 hover:scale-[1.02]"
                                        }`}
                                >
                                    {isLive ? <WifiOff className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
                                    {isLive ? "Stop" : "Monitor"}
                                </button>
                                
                                <button 
                                    onClick={(e) => { e.stopPropagation(); clearStudentLogs(sid); }}
                                    className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 transition-all"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </motion.div>
                    );
                })}
             </AnimatePresence>
          </div>
        </section>

        {/* --- RIGHT PANEL: DETAILED LOGS --- */}
        <section className="h-full flex flex-col bg-white/60 backdrop-blur-2xl rounded-[2.5rem] border border-white/50 shadow-xl overflow-hidden relative">
             
             {/* Logs Header */}
             <div className="px-8 py-6 border-b border-slate-200/50 bg-white/40 backdrop-blur-md z-20 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner">
                        <Activity className="h-6 w-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-slate-800">
                            {selectedStudentId ? "Audit Trail" : "Select a Candidate"}
                        </h2>
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                           {selectedStudentId ? (
                               <>
                                <span className="px-2 py-0.5 bg-slate-200 rounded text-slate-700">{selectedStudentId}</span>
                                <span>• Live Updates</span>
                               </>
                           ) : (
                               <span>Real-time anomaly detection log</span>
                           )}
                        </div>
                    </div>
                </div>
                
                {selectedStudentId && (
                     <div className="flex items-center gap-2">
                        <span className="px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-100">
                            {logsByStudent[selectedStudentId]?.length || 0} Events
                        </span>
                     </div>
                )}
             </div>

             {/* Logs Content */}
             <div className="flex-1 overflow-y-auto p-8 space-y-4 scrollbar-thin scrollbar-thumb-indigo-100">
                {!selectedStudentId && (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                        <div className="h-24 w-24 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                            <Maximize2 className="h-10 w-10 text-slate-300" />
                        </div>
                        <p className="text-lg font-bold text-slate-500">No Student Selected</p>
                        <p className="text-sm font-medium">Select a student from the sidebar to view detailed logs.</p>
                    </div>
                )}

                <AnimatePresence mode="popLayout">
                    {selectedLogs.map((log) => (
                        <LogItem key={log.id} log={log} />
                    ))}
                </AnimatePresence>

                {selectedStudentId && selectedLogs.length === 0 && (
                     <div className="h-full flex flex-col items-center justify-center">
                        <div className="h-20 w-20 rounded-full bg-emerald-50 text-emerald-300 flex items-center justify-center mb-4 animate-pulse">
                            <ShieldAlert className="h-10 w-10" />
                        </div>
                        <p className="text-slate-500 font-bold">No anomalies detected yet.</p>
                        <p className="text-slate-400 text-xs mt-1">System is actively monitoring...</p>
                     </div>
                )}
             </div>
        </section>

      </main>
    </div>
  );
};

// --- Sub-Component: Log Item ---
const LogItem = ({ log }) => {
  const isHighRisk = log.risk === "HIGH";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ scale: 1.01 }}
      className={`relative p-5 rounded-3xl border transition-all duration-300 group
        ${
          isHighRisk
            ? "bg-rose-50/80 border-rose-100 shadow-sm shadow-rose-100"
            : "bg-white/60 border-slate-100 hover:bg-white/90 hover:shadow-md"
        }`}
    >
      <div className="flex gap-4">
          {/* Icon Column */}
          <div className="shrink-0">
             <div className={`h-10 w-10 rounded-full flex items-center justify-center border
                 ${isHighRisk 
                    ? "bg-rose-100 border-rose-200 text-rose-600" 
                    : "bg-white border-slate-200 text-slate-400"}`}>
                 {isHighRisk ? <AlertTriangle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
             </div>
          </div>

          {/* Content Column */}
          <div className="flex-1">
             <div className="flex justify-between items-center mb-1">
                <span className={`text-[10px] font-extrabold uppercase tracking-widest
                    ${isHighRisk ? "text-rose-600" : "text-slate-400"}`}>
                    {isHighRisk ? "Violation Detected" : "Status Update"}
                </span>
                <span className="text-xs font-bold text-slate-400 font-mono">{log.timestamp}</span>
             </div>
             
             <h3 className={`text-base font-bold leading-tight ${isHighRisk ? "text-slate-800" : "text-slate-600"}`}>
                {log.value}
             </h3>

             {/* Snapshot Area */}
             {log.snapshot && (
                <motion.div
                    initial={{ height: 0, opacity: 0, marginTop: 0 }}
                    animate={{ height: "auto", opacity: 1, marginTop: 12 }}
                    className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm max-w-sm"
                >
                    <img
                        src={`data:image/jpeg;base64,${log.snapshot}`}
                        alt="Evidence"
                        className="w-full h-auto object-cover"
                    />
                    <div className="bg-slate-50 px-3 py-1.5 border-t border-slate-100 text-[10px] font-bold text-slate-500 uppercase flex justify-between">
                        <span>Captured Frame</span>
                        <span>Evidence ID: #{log.id.slice(0,4)}</span>
                    </div>
                </motion.div>
             )}
          </div>
      </div>
    </motion.div>
  );
};

export default Proctor;