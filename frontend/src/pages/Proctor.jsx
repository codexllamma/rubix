import React, { useEffect, useRef, useState } from 'react';

const Proctor = () => {
  const [logs, setLogs] = useState([]);
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = new WebSocket('ws://127.0.0.1:8000/ws');
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("Proctor Dashboard Connected ✅");
      setIsConnected(true);
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.value || data.risk) {
          // FIX: Generate timestamp here so it stays static
          const newLog = { 
            ...data, 
            timestamp: new Date().toLocaleTimeString() 
          };
          setLogs((prev) => [newLog, ...prev]);
        }
      } catch (err) {
        console.error("Error parsing message:", err);
      }
    };

    socket.onclose = () => {
      console.log("Proctor WebSocket Disconnected ❌");
      setIsConnected(false);
    };

    return () => {
      if (socketRef.current) socketRef.current.close();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">👨‍🏫 AI Proctoring Dashboard</h1>
        <div className={`px-4 py-1 rounded-full text-sm font-semibold ${isConnected ? 'bg-green-600' : 'bg-red-600'}`}>
          {isConnected ? "● Live Connection" : "○ Disconnected"}
        </div>
      </div>
      
      {/* Real-time Status Alert Box */}
      <div className={`p-8 rounded-xl text-center text-3xl font-bold mb-6 transition-colors duration-300 shadow-lg
        ${logs[0]?.risk === 'HIGH' ? 'bg-red-600' : 'bg-green-600'}`}>
        Current Status: {logs[0]?.value || (isConnected ? "Monitoring Started..." : "Connecting...")}
      </div>

      <h3 className="text-xl font-semibold mb-4">Live Audit Logs</h3>
      <div className="h-96 overflow-y-auto bg-gray-100 rounded-xl text-gray-800 shadow-inner">
        {logs.length === 0 ? (
          <p className="p-10 text-center text-gray-500">
            Waiting for student data stream...
          </p>
        ) : (
          logs.map((log, index) => (
            <div key={index} className={`flex justify-between items-center p-4 border-b border-gray-300 
              ${log.risk === 'HIGH' ? 'bg-red-50' : 'bg-white'} animate-fade-in`}>
              <span>
                <strong className="text-gray-500 mr-4">{log.timestamp}</strong> 
                {log.value}
              </span>
              <span className={`px-3 py-1 rounded text-xs font-bold 
                ${log.risk === 'HIGH' ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>
                {log.risk} RISK
              </span>
            </div>
          ))
        )}
      </div>
      
      <style>{`
        .animate-fade-in {
          animation: fadeIn 0.3s ease-in;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default Proctor;