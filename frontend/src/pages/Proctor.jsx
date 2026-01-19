import React, { useEffect, useRef, useState } from 'react';

const Proctor = () => {
  const [logs, setLogs] = useState([]);
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // 1. Use explicit IP (127.0.0.1) instead of localhost to avoid IPv6 resolution issues
    const socket = new WebSocket('ws://127.0.0.1:8000/ws');
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("Proctor Dashboard Connected ✅");
      setIsConnected(true);
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // We ensure data has the expected fields before updating state
        if (data.value || data.risk) {
          setLogs((prev) => [data, ...prev]);
        }
      } catch (err) {
        console.error("Error parsing message:", err);
      }
    };

    socket.onclose = () => {
      console.log("Proctor WebSocket Disconnected ❌");
      setIsConnected(false);
    };

    socket.onerror = (err) => {
      console.error("Proctor WebSocket Error:", err);
    };

    // 2. Cleanup: Close connection properly
    return () => {
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.close();
      }
    };
  }, []);

  return (
    <div style={{ padding: '20px', background: '#1a202c', color: 'white', minHeight: '100vh', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>👨‍🏫 AI Proctoring Dashboard</h1>
        <div style={{ 
          padding: '5px 15px', 
          borderRadius: '20px', 
          background: isConnected ? '#2f855a' : '#c53030',
          fontSize: '14px' 
        }}>
          {isConnected ? "● Live Connection" : "○ Disconnected"}
        </div>
      </div>
      
      {/* Real-time Status Alert Box */}
      <div style={{ 
        padding: '30px', 
        borderRadius: '12px', 
        background: logs[0]?.risk === 'HIGH' ? '#e53e3e' : '#38a169',
        marginBottom: '20px',
        fontSize: '28px',
        fontWeight: 'bold',
        textAlign: 'center',
        transition: 'background 0.3s ease',
        boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
      }}>
        Current Status: {logs[0]?.value || (isConnected ? "Monitoring Started" : "Connecting to Server...")}
      </div>

      <h3>Live Audit Logs</h3>
      <div style={{ 
        border: 'none', 
        height: '500px', 
        overflowY: 'scroll',
        background: '#f7fafc',
        borderRadius: '12px',
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
      }}>
        {logs.length === 0 ? (
          <p style={{ padding: '20px', color: '#4a5568', textAlign: 'center' }}>
            {isConnected ? "Waiting for student data stream..." : "Attempting to reach backend server..."}
          </p>
        ) : (
          logs.map((log, index) => (
            <div key={index} style={{ 
              padding: '12px 20px', 
              borderBottom: '1px solid #e2e8f0',
              backgroundColor: log.risk === 'HIGH' ? '#fff5f5' : 'white',
              color: '#2d3748',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              animation: index === 0 ? 'fadeIn 0.3s ease-in' : 'none'
            }}>
              <span>
                <strong style={{ color: '#718096', marginRight: '10px' }}>
                  {new Date().toLocaleTimeString()}
                </strong> 
                {log.value}
              </span>
              <span style={{ 
                padding: '4px 12px',
                borderRadius: '4px',
                background: log.risk === 'HIGH' ? '#fed7d7' : '#c6f6d5',
                color: log.risk === 'HIGH' ? '#c53030' : '#2f855a',
                fontWeight: 'bold',
                fontSize: '0.8rem'
              }}>
                {log.risk} RISK
              </span>
            </div>
          ))
        )}
      </div>
      
      {/* CSS for a smooth entry of logs */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default Proctor;