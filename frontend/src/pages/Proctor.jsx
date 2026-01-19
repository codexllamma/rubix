import React, { useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar'; // Assuming you have this, or remove if not

const Proctor = () => {
  const [logs, setLogs] = useState([]);
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  // Auto-connect on mount
  useEffect(() => {
    const connect = () => {
      const socket = new WebSocket('ws://127.0.0.1:8000/ws');
      socketRef.current = socket;

      socket.onopen = () => {
        setIsConnected(true);
        addLog({ value: "System Connected - Monitoring Started", risk: "LOW" });
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.value) {
            addLog(data);
          }
        } catch (err) {
          console.error("Parse error:", err);
        }
      };

      socket.onclose = () => {
        setIsConnected(false);
        addLog({ value: "System Disconnected", risk: "HIGH" });
      };
    };

    connect();

    return () => {
      if (socketRef.current) socketRef.current.close();
    };
  }, []);

  const addLog = (data) => {
    const newLog = {
      ...data,
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    setLogs((prev) => [newLog, ...prev]);
  };

  // Determine Dashboard State
  const currentStatus = logs.length > 0 ? logs[0] : { value: "Waiting for Stream...", risk: "LOW" };
  const isHighRisk = currentStatus.risk === 'HIGH';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900">
      
      {/* If you don't have the Navbar component yet, you can replace this line with a simple <nav> div */}
      <Navbar isConnected={isConnected} />

      <main className="flex-1 p-8 grid grid-cols-[400px_1fr] gap-8 max-w-[1400px] mx-auto w-full box-border">
        
        {/* LEFT: Live Status Panel */}
        <section className="flex flex-col h-full">
          <div className={`
            mt-[30px] h-[70%] rounded-2xl p-8 shadow-md flex flex-col justify-between border transition-all duration-300
            ${isHighRisk 
              ? 'bg-gradient-to-b from-white to-red-50 border-red-200 border-l-[5px] border-l-red-600' 
              : 'bg-gradient-to-b from-white to-emerald-50 border-slate-200 border-l-[5px] border-l-emerald-500'
            }
          `}>
            <div className="text-[13px] uppercase tracking-widest text-slate-600 font-bold">Current Analysis</div>
            
            <div className="text-center py-10">
              <div className={`w-20 h-20 mx-auto mb-5 drop-shadow-sm ${isHighRisk ? 'text-red-600' : 'text-emerald-600'}`}>
                {isHighRisk ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                )}
              </div>
              <h2 className="text-[28px] font-extrabold m-0 text-slate-900">{currentStatus.value}</h2>
              <p className="text-slate-500 text-sm mt-2 font-medium">Last update: {currentStatus.timestamp || '--:--:--'}</p>
            </div>

            <div className="flex justify-between border-t-2 border-slate-100 pt-5">
              <div className="flex flex-col">
                <span className="text-[11px] uppercase text-slate-500 font-bold mb-1">Confidence</span>
                <span className="font-bold text-base text-slate-900">98%</span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[11px] uppercase text-slate-500 font-bold mb-1">Session ID</span>
                <span className="font-bold text-base text-slate-900">#8492-AB</span>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT: Activity Feed */}
        <section className="bg-white rounded-2xl shadow-md border border-slate-200 flex flex-col overflow-hidden h-[600px] mt-[30px]">
          <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
            <h3 className="m-0 text-lg font-bold text-slate-900">Activity Feed</h3>
            <button 
              className="bg-white border border-slate-300 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 cursor-pointer transition-colors hover:bg-slate-100 hover:text-slate-900"
              onClick={() => setLogs([])}
            >
              Clear History
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 bg-white custom-scrollbar">
            {logs.length === 0 ? (
              <div className="text-center text-slate-400 py-10">No activity recorded yet.</div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex gap-4 mb-6 relative group">
                  {/* Vertical Line (Hidden for last item) */}
                  <div className="absolute left-[77px] top-6 bottom-[-30px] w-0.5 bg-slate-200 group-last:hidden"></div>

                  {/* Time */}
                  <div className="w-[60px] text-xs text-slate-500 text-right pt-3 font-semibold tabular-nums">
                    {log.timestamp}
                  </div>

                  {/* Marker Dot */}
                  <div className={`
                    w-3.5 h-3.5 rounded-full border-[3px] border-white shadow-[0_0_0_2px_#e2e8f0] mt-3 z-10
                    ${log.risk === 'HIGH' ? 'bg-red-600 shadow-red-200' : 'bg-slate-300'}
                  `}></div>

                  {/* Content Card */}
                  <div className={`
                    flex-1 p-4 rounded-xl border flex justify-between items-center
                    ${log.risk === 'HIGH' 
                      ? 'bg-red-50 border-red-200 border-l-4 border-l-red-600' 
                      : 'bg-slate-50 border-slate-200'
                    }
                  `}>
                    <div className={`text-sm font-semibold ${log.risk === 'HIGH' ? 'text-red-800' : 'text-slate-900'}`}>
                      {log.value}
                    </div>
                    {log.risk === 'HIGH' && (
                      <span className="bg-red-100 text-red-800 text-[11px] font-extrabold px-2.5 py-1 rounded-md border border-red-200">
                        ATTENTION
                      </span>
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