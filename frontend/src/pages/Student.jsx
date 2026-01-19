import React, { useEffect, useRef, useState } from 'react';
import Navbar from '@/components/navbar';

const Student = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  
  // 1. Define the missing state for the Navbar
  const [status, setStatus] = useState("Connecting...");
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    console.log("🚀 Student Component Mounted");

    // 2. Setup Camera
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(err => setStatus("Camera Error: " + err.message));

    // 3. Setup WebSocket
    const connect = () => {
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
        // Update Navbar state
        setIsConnected(true);
      };

      socket.onclose = () => {
        console.log("🔌 WebSocket Disconnected");
        setStatus("Disconnected");
        // Update Navbar state
        setIsConnected(false);
      };

      socket.onerror = (error) => {
        console.error("❌ WebSocket Error:", error);
        setIsConnected(false);
      };
    };

    connect();

    // 4. Frame Sender Loop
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
        socketRef.current = null;
      }

      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#f3f4f6' }}>
      
      {/* Pass the reactive state to Navbar */}
      <Navbar isConnected={isConnected}/>
      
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
          backgroundColor: isConnected ? '#059669' : '#dc2626' // Also use isConnected here for consistency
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