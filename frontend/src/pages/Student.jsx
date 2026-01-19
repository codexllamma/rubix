import React, { useEffect, useRef, useState } from 'react';

const Student = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    console.log("🚀 Student Component Mounted");

    // 1. Setup Camera
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(err => setStatus("Camera Error: " + err.message));

    // 2. Setup WebSocket
    const connect = () => {
      // FIX: Check if socket exists AND is in a valid state (CONNECTING or OPEN)
      // If readyState is 0 (CONNECTING) or 1 (OPEN), we don't need a new one.
      if (socketRef.current && (socketRef.current.readyState === 0 || socketRef.current.readyState === 1)) {
        console.log("⚠️ Active WebSocket already exists. Skipping.");
        return;
      }

      console.log("🔌 Connecting to WebSocket...");
      const socket = new WebSocket('ws://127.0.0.1:8000/ws');
      socketRef.current = socket;

      socket.onopen = () => {
        console.log("✅ WebSocket Connected");
        setStatus("Connected - Exam Monitored");
      };

      socket.onclose = () => {
        console.log("🔌 WebSocket Disconnected");
        setStatus("Disconnected");
      };

      socket.onerror = (error) => console.error("❌ WebSocket Error:", error);
    };

    connect();

    // 3. Frame Sender Loop
    const interval = setInterval(() => {
      if (socketRef.current?.readyState === WebSocket.OPEN && videoRef.current) {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        context.drawImage(videoRef.current, 0, 0, 640, 480);
        const base64Image = canvas.toDataURL('image/jpeg', 0.5);
        socketRef.current.send(JSON.stringify({ type: 'frame', image: base64Image }));
      }
    }, 200);

    // CLEANUP
    return () => {
      console.log("🧹 Cleaning up resources");
      clearInterval(interval);
      
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null; // <--- CRITICAL FIX: Reset ref to null
      }

      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#f3f4f6' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>Student Exam Portal</h2>
      
      <div style={{ position: 'relative' }}>
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          padding: '5px 12px',
          borderRadius: '4px',
          color: 'white',
          fontSize: '14px',
          fontWeight: 'bold',
          zIndex: 10,
          backgroundColor: status.includes("Connected") ? '#059669' : '#dc2626'
        }}>
          {status}
        </div>

        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted
          style={{ 
            width: '640px', 
            borderRadius: '12px', 
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            transform: 'scaleX(-1)'
          }} 
        />
        
        <canvas 
          ref={canvasRef} 
          width="640" 
          height="480" 
          style={{ display: 'none' }} 
        />
      </div>
      
      <p style={{ marginTop: '15px', color: '#6b7280', fontSize: '14px' }}>
        Please ensure your face is clearly visible at all times.
      </p>
    </div>
  );
};

export default Student;