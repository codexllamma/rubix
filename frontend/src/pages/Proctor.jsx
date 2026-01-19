import React, { useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';

const Proctor = () => {
  const [logs, setLogs] = useState([]);
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

 useEffect(() => {
  let isMounted = true;
  let socket = null;

  const connect = () => {
    // Only attempt connection if component is mounted
    if (!isMounted) return;

    console.log("🔌 Attempting Proctor Connection...");
    socket = new WebSocket('ws://127.0.0.1:8000/ws/proctor');
    socketRef.current = socket;

    socket.onopen = () => {
      if (isMounted) {
        console.log("✅ Proctor Dashboard Connected");
        setIsConnected(true);
      }
    };

    socket.onmessage = (event) => {
      if (!isMounted) return;
      try {
        const data = JSON.parse(event.data);
        // Ensure data exists before processing
        if (data) {
          const newLog = {
            ...data,
            id: Date.now(),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          };
          setLogs((prev) => [newLog, ...prev].slice(0, 50));
        }
      } catch (err) {
        console.error("❌ Parse error:", err);
      }
    };

    socket.onclose = () => {
      if (isMounted) {
        console.log("⚠️ Proctor WebSocket Closed");
        setIsConnected(false);
      }
    };

    socket.onerror = (error) => {
      console.error("❌ WebSocket Error:", error);
    };
  };

  connect();

  return () => {
    console.log("🧹 Cleaning up Proctor Socket");
    isMounted = false;
    if (socket) {
      // Check readyState to avoid closing an already closing/closed connection
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close();
      }
    }
  };
}, []);

  const currentStatus = logs[0] || { value: "Waiting for Stream...", risk: "LOW" };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar isConnected={isConnected} />

      <main className="pt-28 pb-8 px-8 grid grid-cols-[420px_1fr] gap-8 max-w-[1500px] mx-auto w-full">
        
        {/* LEFT: Live Status Focus */}
        <section className="flex flex-col">
          <div className={`sticky top-28 rounded-3xl p-8 shadow-xl border-t-4 transition-all duration-500 bg-white
            ${currentStatus.risk === 'HIGH' ? 'border-red-500' : 'border-emerald-500'}`}>
            
            <span className="text-[10px] uppercase tracking-widest font-black text-slate-400">Current AI Assessment</span>
            
            <div className="mt-10 mb-10 text-center">
              <h2 className={`text-4xl font-black mb-2 tracking-tight ${currentStatus.risk === 'HIGH' ? 'text-red-600' : 'text-slate-900'}`}>
                {currentStatus.value}
              </h2>
              <p className="text-slate-400 font-medium">Student: {currentStatus.student_id || 'None'}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-6">
              <div className="bg-slate-50 p-4 rounded-2xl">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Risk Level</p>
                <p className={`font-bold ${currentStatus.risk === 'HIGH' ? 'text-red-500' : 'text-emerald-500'}`}>{currentStatus.risk}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl text-right">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Last Update</p>
                <p className="font-bold text-slate-700">{currentStatus.timestamp || '--:--'}</p>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT: Feed with Evidence */}
        <section className="bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col overflow-hidden h-[calc(100vh-140px)]">
          <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xl font-bold">Activity Log <span className="text-slate-300 font-normal ml-2">{logs.length}</span></h3>
            <button onClick={() => setLogs([])} className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors">CLEAR ALL</button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-6">
            {logs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-300">
                <div className="text-5xl mb-4">📡</div>
                <p className="font-medium">Establishing secure connection...</p>
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className={`group relative pl-8 border-l-2 transition-all 
                  ${log.risk === 'HIGH' ? 'border-red-200' : 'border-slate-100'}`}>
                  
                  {/* Timeline Dot */}
                  <div className={`absolute -left-[7px] top-1 w-3 h-3 rounded-full border-2 border-white
                    ${log.risk === 'HIGH' ? 'bg-red-500' : 'bg-slate-300'}`} />

                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-400 tabular-nums">{log.timestamp}</span>
                      <span className="text-xs font-black px-2 py-0.5 rounded bg-slate-100 text-slate-500">{log.student_id}</span>
                      <span className={`text-sm font-bold ${log.risk === 'HIGH' ? 'text-red-600' : 'text-slate-700'}`}>{log.value}</span>
                    </div>

                    {/* Image Snapshot for High Risk */}
                    {log.snapshot && (
                      <div className="relative w-full max-w-md rounded-2xl overflow-hidden border-2 border-red-100 shadow-lg transition-transform hover:scale-[1.02]">
                        <div className="absolute top-2 left-2 bg-red-600 text-[10px] text-white px-2 py-1 rounded font-black z-10">AI EVIDENCE CAPTURE</div>
                        <img src={`data:image/jpeg;base64,${log.snapshot}`} alt="Evidence" className="w-full h-auto" />
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Proctor;