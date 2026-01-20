import React, { useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';

const Student = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const [status, setStatus] = useState("Connecting...");
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // 1. Setup Camera
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: true })
      .then(stream => {
        if (videoRef.current) videoRef.current.srcObject = stream;
        // --- AUDIO MONITORING LOGIC ---
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const source = audioContext.createMediaStreamSource(stream);
  const processor = audioContext.createScriptProcessor(2048, 1, 1);

  source.connect(processor);
  processor.connect(audioContext.destination);

  processor.onaudioprocess = (e) => {
    // Check if the socket is open before sending
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      const inputData = e.inputBuffer.getChannelData(0);
      let sum = 0;
      
      // Calculate Root Mean Square (RMS) volume
      for (let i = 0; i < inputData.length; i++) {
        sum += inputData[i] * inputData[i];
      }
      const volume = Math.sqrt(sum / inputData.length);

      // Send volume as JSON text to match main.py logic
      socketRef.current.send(JSON.stringify({ "audio_level": volume }));
    }
  };
      })
      .catch(err => {
        console.error("Camera Error:", err);
        setStatus("Camera Error");
      });

    // 2. Setup WebSocket (Matching your main.py routing)
    const socket = new WebSocket("ws://127.0.0.1:8000/ws/STUDENT_01");
    socketRef.current = socket;

    socket.onopen = () => {
      setStatus("Connected - Monitoring Active");
      setIsConnected(true);
    };

    socket.onclose = () => {
      setStatus("Disconnected");
      setIsConnected(false);
      socketRef.current = null;
    };

    // 3. Binary Frame Sender Loop (5 FPS)
    const interval = setInterval(() => {
      if (socketRef.current?.readyState === WebSocket.OPEN && videoRef.current) {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        context.drawImage(videoRef.current, 0, 0, 640, 480);
        
        canvas.toBlob((blob) => {
          if (blob && socketRef.current?.readyState === WebSocket.OPEN) {
            socketRef.current.send(blob); 
          }
        }, 'image/jpeg', 0.4);
      }
    }, 200);

    return () => {
      clearInterval(interval);
      if (socketRef.current) socketRef.current.close();
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
      <Navbar isConnected={isConnected} />

      <main className="flex-1 flex flex-col items-center justify-center pt-20 px-6">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black tracking-tight text-slate-900 uppercase">
            Official Exam <span className="text-blue-600">Environment</span>
          </h2>
          <p className="text-slate-500 font-medium mt-2">ID: STUDENT_01 • Session Active</p>
        </div>

        {/* The "Monitoring Lens" Video Container */}
        <div className="relative group">
          
          {/* External 3D Frame Decorations */}
          <div className="absolute -inset-4 border border-slate-200 rounded-[40px] -z-10 bg-white/50 shadow-xl shadow-slate-200/50" />
          
          <div className="relative border-[8px] border-white rounded-[32px] overflow-hidden shadow-2xl bg-black aspect-video w-full max-w-3xl">
            
            {/* 1. AI Scanning Overlay Effect */}
            <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
               {/* Scanning Line */}
               <div className="w-full h-[2px] bg-blue-500/50 shadow-[0_0_15px_#3b82f6] absolute top-0 animate-scan" />
               {/* Vignette */}
               <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.3)]" />
            </div>

            {/* 2. Status Badge Layer */}
            <div className="absolute top-6 left-6 z-30 flex items-center gap-3">
              <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider backdrop-blur-md border shadow-lg transition-colors
                ${isConnected ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`} />
                {status}
              </div>
              
              {/* Rec Indicator */}
              {isConnected && (
                <div className="bg-black/40 backdrop-blur-md border border-white/10 text-white px-3 py-1.5 rounded-full text-[10px] font-bold flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  REC
                </div>
              )}
            </div>

            {/* 3. The Live Feed */}
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted
              className="w-full h-full object-cover scale-x-[-1]" 
            />
            
            <canvas ref={canvasRef} width="640" height="480" className="hidden" />
          </div>
        </div>

        {/* Footer Instructions Card */}
        <div className="mt-12 w-full max-w-2xl bg-white p-6 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Position</p>
            <p className="text-sm font-bold text-slate-700">Center Frame</p>
          </div>
          <div className="border-x border-slate-100 px-4">
            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Integrity</p>
            <p className="text-sm font-bold text-slate-700">AI Monitored</p>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Audio</p>
            <p className="text-sm font-bold text-slate-700">Ambience Low</p>
          </div>
        </div>
      </main>

      {/* Global CSS for the Scan Line Animation */}
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 4s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Student;