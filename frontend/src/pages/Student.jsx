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
      .catch(err => console.error("Camera Error:", err));

    // 2. Setup WebSocket with a check to prevent multiple instances
    const connect = () => {
      const socket = new WebSocket('ws://127.0.0.1:8000/ws');
      socketRef.current = socket;

      socket.onopen = () => {
        console.log("WebSocket Connected ✅");
        setStatus("Connected");
      };

      socket.onclose = () => {
        console.log("WebSocket Disconnected ❌");
        setStatus("Disconnected");
      };

      socket.onerror = (err) => {
        console.error("WebSocket Error:", err);
      };
    };

    connect();

    // 3. Frame Sender Loop
    const interval = setInterval(() => {
      // ONLY send if socket is OPEN (State 1)
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN && videoRef.current) {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        context.drawImage(videoRef.current, 0, 0, 640, 480);
        
        const base64Image = canvas.toDataURL('image/jpeg', 0.3);
        socketRef.current.send(JSON.stringify({ type: 'frame', image: base64Image }));
      }
    }, 200); // 5 FPS is safer for local testing

    // 4. Cleanup
    return () => {
      clearInterval(interval);
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h2>Student Exam Feed</h2>
      <div style={{ color: status === "Connected" ? "green" : "red" }}>
        Status: {status}
      </div>
      <div className="bg-red-500 text-white p-4">
        CHECKING TAILWIND
      </div>
      <video ref={videoRef} autoPlay playsInline style={{ width: '400px', borderRadius: '10px', border: '2px solid #333' }} />
      <canvas ref={canvasRef} width="640" height="480" style={{ display: 'none' }} />
    </div>
  );
};

export default Student;