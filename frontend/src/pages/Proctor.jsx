import React, { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Peer from "simple-peer";

const Proctor = () => {
  const [logs, setLogs] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [activeStreams, setActiveStreams] = useState({}); // { student_id: MediaStream }

  const socketRef = useRef(null);
  const peersRef = useRef({}); // { student_id: Peer }

  // ✅ Cloudflared host (hardcoded for now)

    const WS_BASE = import.meta.env.VITE_WS_HOST;
    
  // --- WebRTC Logic: Initiate Call ---
  const startLiveFeed = (studentId) => {
    if (!studentId) return;
    if (peersRef.current[studentId]) return; // avoid duplicates

    console.log(`📡 Initiating WebRTC call to ${studentId}`);

    const peer = new Peer({
      initiator: true,
      trickle: false,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
    });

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
      console.log(`🎥 Received stream from ${studentId}`);
      setActiveStreams((prev) => ({ ...prev, [studentId]: stream }));
    });

    peer.on("close", () => {
      console.log(`🧹 Peer closed for ${studentId}`);
      setActiveStreams((prev) => {
        const copy = { ...prev };
        delete copy[studentId];
        return copy;
      });
      delete peersRef.current[studentId];
    });

    peer.on("error", (err) => console.error("Peer error:", err));

    peersRef.current[studentId] = peer;
  };

  useEffect(() => {
    let isMounted = true;



    
    const socket = new WebSocket(`${WS_BASE}/ws/proctor`);
    socketRef.current = socket;

    socket.onopen = () => {
      if (!isMounted) return;
      console.log("✅ Proctor Dashboard Connected");
      setIsConnected(true);
    };

    socket.onmessage = (event) => {
      if (!isMounted) return;

      try {
        const data = JSON.parse(event.data);

        // 1) Handle WebRTC Signaling
        if (data.type === "signal") {
          const senderId = data.sender_id;
          const targetPeer = peersRef.current[senderId];

          if (targetPeer && data.signal) {
            targetPeer.signal(data.signal);
          }
          return;
        }

        // 2) Handle AI Logs from backend
        // Backend sends: { student_id, value, risk, snapshot? }
        if (data.student_id && (data.value || data.risk)) {
          const newLog = {
            ...data,
            id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2),
            value: data.value || data.status || "Unknown",
            risk: data.risk || "LOW",
            timestamp: new Date().toLocaleTimeString(),
          };

          setLogs((prev) => [newLog, ...prev].slice(0, 50));
          return;
        }

        // If something else arrives:
        console.log("ℹ️ Unknown WS payload:", data);
      } catch (err) {
        console.error("❌ Parse error:", err);
      }
    };

    socket.onerror = (e) => {
      console.log("❌ Proctor WS Error", e);
    };

    socket.onclose = (e) => {
      console.log("🔴 Proctor WS Closed", e.code, e.reason);
      if (isMounted) setIsConnected(false);
    };

    return () => {
      isMounted = false;

      try {
        socket.close();
      } catch {}

      // Kill peers + streams
      Object.values(peersRef.current).forEach((p) => {
        try {
          p.destroy();
        } catch {}
      });
      peersRef.current = {};
      setActiveStreams({});
    };
  }, [WS_BASE]);

  const currentStatus = logs[0] || { value: "Awaiting Data", risk: "LOW" };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar isConnected={isConnected} />

      <main className="pt-28 pb-8 px-8 grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8 max-w-[1600px] mx-auto w-full">
        {/* LEFT: Live Status & Controls */}
        <section className="flex flex-col gap-6">
          <div
            className={`rounded-3xl p-8 shadow-xl border-t-4 bg-white transition-all
            ${currentStatus.risk === "HIGH" ? "border-red-500" : "border-emerald-500"}`}
          >
            <span className="text-[10px] uppercase tracking-widest font-black text-slate-400">
              Latest AI Assessment
            </span>

            <div className="mt-6 mb-6">
              <h2
                className={`text-3xl font-black ${
                  currentStatus.risk === "HIGH" ? "text-red-600" : "text-slate-900"
                }`}
              >
                {currentStatus.value}
              </h2>

              <p className="text-slate-400 text-sm mt-1">
                ID: {currentStatus.student_id || "Waiting..."}
              </p>
            </div>

            <div className="flex gap-2">
              {currentStatus.student_id && (
                <button
                  onClick={() => startLiveFeed(currentStatus.student_id)}
                  className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                >
                  🚀 Request Live View
                </button>
              )}
            </div>
          </div>

          {/* WebRTC Video Grid */}
          <div className="bg-slate-900 rounded-3xl p-4 shadow-2xl min-h-[300px]">
            <h4 className="text-white text-xs font-bold mb-4 px-2 uppercase tracking-widest opacity-50">
              Active P2P Feeds
            </h4>

            <div className="grid grid-cols-1 gap-4">
              {Object.keys(activeStreams).length === 0 && (
                <p className="text-slate-500 text-center py-10 text-xs italic">
                  No active live streams
                </p>
              )}

              {Object.entries(activeStreams).map(([id, stream]) => (
                <div
                  key={id}
                  className="relative rounded-2xl overflow-hidden border-2 border-indigo-500/30"
                >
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
        </section>

        {/* RIGHT: Activity Log */}
        <section className="bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col overflow-hidden h-[calc(100vh-140px)]">
          <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-20">
            <h3 className="font-bold">
              Audit History{" "}
              <span className="ml-2 px-2 py-0.5 bg-slate-100 rounded-full text-xs text-slate-400">
                {logs.length}
              </span>
            </h3>

            <button
              onClick={() => setLogs([])}
              className="text-xs font-bold text-slate-400 hover:text-red-500"
            >
              CLEAR
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-6">
            {logs.map((log) => (
              <div
                key={log.id}
                className={`pl-6 border-l-2 ${
                  log.risk === "HIGH"
                    ? "border-red-500 bg-red-50/30 p-4 rounded-r-2xl"
                    : "border-slate-100"
                }`}
              >
                <div className="flex items-center gap-4 mb-2">
                  <span className="text-[10px] font-bold text-slate-400">{log.timestamp}</span>
                  <span className="text-[10px] font-black bg-slate-800 text-white px-2 py-0.5 rounded">
                    {log.student_id}
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      log.risk === "HIGH" ? "text-red-600" : "text-slate-700"
                    }`}
                  >
                    {log.value}
                  </span>
                </div>

                {log.snapshot && (
                  <div className="max-w-md rounded-xl overflow-hidden shadow-md border border-red-100">
                    <img src={`data:image/jpeg;base64,${log.snapshot}`} alt="Evidence" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Proctor;
