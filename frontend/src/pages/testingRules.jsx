import React, { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import {
  Camera,
  Mic,
  Wifi,
  Shield,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import StudentNavbar from "@/components/studentNav";
import { useNavigate } from "react-router-dom";


function StatusIndicator({ icon: Icon, label, value }) {
  
  
  return (
    <div className="flex-1 rounded-xl border border-border bg-card p-4">
      <div className="mb-2 flex items-center gap-1.5">
        <Icon className="h-4 w-4 text-success" />
        <span className="text-xs font-semibold uppercase tracking-wider text-success">
          {label}
        </span>
      </div>
      <span className="text-xl font-bold text-foreground">{value}</span>
    </div>
  );
}


function ProhibitedBehavior({ number, title, description }) {
  return (
    <div className="flex gap-4">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
        {number}
      </div>
      <div>
        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}


export default function TestingRules() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);

  const [status, setStatus] = useState("Connecting...");
  const [isConnected, setIsConnected] = useState(false);
  const [agreed, setAgreed] = useState(false);
 const navigate = useNavigate(); 
  
  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480 } })
      .then((stream) => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => setStatus("Camera Error"));

    const socket = new WebSocket("ws://127.0.0.1:8000/ws/STUDENT_01");
    socketRef.current = socket;

    socket.onopen = () => {
      setStatus("Connected - Monitoring Active");
      setIsConnected(true);
    };

    socket.onclose = () => {
      setStatus("Disconnected");
      setIsConnected(false);
    };

    const interval = setInterval(() => {
      if (socket.readyState === WebSocket.OPEN && videoRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(videoRef.current, 0, 0, 640, 480);
        canvas.toBlob(
          (blob) => blob && socket.send(blob),
          "image/jpeg",
          0.4
        );
      }
    }, 200);

    return () => {
      clearInterval(interval);
      socket.close();
      videoRef.current?.srcObject?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <StudentNavbar isConnected={isConnected} />

      {/* ================= CAMERA SECTION ================= */}
      <main className="flex flex-col items-center pt-20 px-6">
        <div className="relative group">
          <div className="absolute -inset-4 rounded-[40px] bg-white/50 border shadow-xl" />

          <div className="relative aspect-video w-full max-w-3xl overflow-hidden rounded-[32px] border-[8px] border-white bg-black shadow-2xl">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="h-full w-full object-cover scale-x-[-1]"
            />
            <canvas ref={canvasRef} width="640" height="480" className="hidden" />

            <div className="absolute top-6 left-6 flex gap-3">
              <div className={`px-4 py-1.5 rounded-full text-xs font-bold backdrop-blur-md border
                ${isConnected
                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                  : "bg-red-500/20 text-red-400 border-red-500/30"
                }`}>
                {status}
              </div>
            </div>
          </div>
        </div>

        {/* ================= RULES SECTION ================= */}
        <section className="mt-16 w-full max-w-4xl">
          {/* System Status */}
          <div className="mb-8 grid grid-cols-3 gap-4">
            <StatusIndicator icon={Camera} label="Camera" value="Active" />
            <StatusIndicator icon={Mic} label="Microphone" value="Detected" />
            <StatusIndicator icon={Wifi} label="Internet" value="Stable" />
          </div>

          {/* Prohibited Behaviors */}
          <div className="mb-8 rounded-xl bg-card p-6 shadow-card">
            <h2 className="mb-6 flex items-center gap-2 text-lg font-semibold">
              
              Prohibited Behaviors
            </h2>

            <div className="space-y-6">
              <ProhibitedBehavior
                number={1}
                title="No Browser Tab Switching"
                description="Switching tabs or apps may result in disqualification."
              />
              <ProhibitedBehavior
                number={2}
                title="Maintain Visual Frame"
                description="Your face must remain centered and visible at all times."
              />
              <ProhibitedBehavior
                number={3}
                title="No External Assistance"
                description="Phones, smart devices, or help from others are prohibited."
              />
              <ProhibitedBehavior
                number={4}
                title="Clipboard Restrictions"
                description="Copy / paste actions are monitored and restricted."
              />
            </div>
          </div>

          {/* AI Disclosure */}
          <div className="mb-8 rounded-xl border border-primary/20 bg-primary/5 p-6">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 text-primary" />
              <p className="text-sm text-muted-foreground">
                By proceeding, you consent to AI-based camera and microphone
                monitoring during the examination.
              </p>
            </div>
          </div>

          {/* Agreement */}
          <div className="mb-8 flex items-start gap-3">
            <Checkbox
              checked={agreed}
              onCheckedChange={(v) => setAgreed(v === true)}
            />
            <span className="text-sm text-foreground">
              I agree to the exam rules and regulations.
            </span>
          </div>

          {/* Proceed */}
          <div className="flex justify-end">
            <Button
    variant="exam"
    size="lg"
    disabled={!agreed}
    
    onClick={() => navigate("/exam")}
    className={`gap-2 transition-colors
      ${agreed 
        ? "bg-blue-600 hover:bg-blue-700 text-white" 
        : "bg-slate-400 text-white cursor-not-allowed"
      }`}
  >
    Proceed to Exam
    <ArrowRight className="h-4 w-4" />
  </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
