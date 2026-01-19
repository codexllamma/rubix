import React, { useEffect, useRef, useState } from 'react';

const Student = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    // 1. Setup Camera
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      .then(stream => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(err => {
        console.error("Camera Error:", err);
        setStatus("Camera Error: " + err.message);
      });

    // 2. Setup WebSocket
    const connect = () => {
      // Ensure we don't create multiple sockets
      if (socketRef.current) return;

      const socket = new WebSocket('ws://127.0.0.1:8000/ws');
      socketRef.current = socket;

      socket.onopen = () => {
        setStatus("Connected - Exam Monitored");
      };

      socket.onclose = () => {
        setStatus("Disconnected");
        socketRef.current = null;
      };
    };

    connect();

    // 3. Frame Sender Loop (5 FPS)
    const interval = setInterval(() => {
      if (socketRef.current?.readyState === WebSocket.OPEN && videoRef.current) {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        
        // Draw video frame to hidden canvas
        context.drawImage(videoRef.current, 0, 0, 640, 480);
        
        // Convert to Base64 (JPEG quality 0.5 for speed)
        const base64Image = canvas.toDataURL('image/jpeg', 0.5);
        
        // Send to backend
        socketRef.current.send(JSON.stringify({ type: 'frame', image: base64Image }));
      }
    }, 200);

    // Cleanup
    return () => {
      clearInterval(interval);
      if (socketRef.current) socketRef.current.close();
      
      // Stop the camera stream when leaving the page
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#f3f4f6' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>Student Exam Portal</h2>
      
      <div style={{ position: 'relative' }}>
        {/* Status Badge Overlay */}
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

        {/* Video Feed - Visible */}
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted
          style={{ 
            width: '640px', 
            borderRadius: '12px', 
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            transform: 'scaleX(-1)' // Mirror effect
          }} 
        />
        
        {/* Canvas - HIDDEN (This fixes the double video issue) */}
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