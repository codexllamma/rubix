import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Mic,
  Wifi,
  Shield,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

// --- Components ---
function StatusIndicator({ icon: Icon, label, value, active }) {
  return (
    <div className={`flex-1 rounded-2xl border p-4 transition-all ${
      active 
        ? "bg-emerald-50/50 border-emerald-200" 
        : "bg-white/60 border-white/40"
    }`}>
      <div className="mb-2 flex items-center gap-2">
        <Icon className={`h-4 w-4 ${active ? "text-emerald-600" : "text-slate-400"}`} />
        <span className={`text-xs font-bold uppercase tracking-wider ${active ? "text-emerald-700" : "text-slate-500"}`}>
          {label}
        </span>
      </div>
      <span className={`text-lg font-bold ${active ? "text-slate-800" : "text-slate-400"}`}>
        {value}
      </span>
    </div>
  );
}

export default function TestingRules() {
  const videoRef = useRef(null);
  const [status, setStatus] = useState("Initializing...");
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const username = location.state?.username || "Student"; // Keep username persistence

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480 }, audio: true })
      .then((stream) => {
        if (videoRef.current) videoRef.current.srcObject = stream;
        setStatus("System Ready");
        setIsCameraReady(true);
      })
      .catch(() => setStatus("Permission Denied"));

    return () => {
      // Clean up tracks when leaving this page
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center justify-center p-6 font-sans">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-blue-200/40 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-200/40 rounded-full blur-[100px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-5xl bg-white/70 backdrop-blur-xl rounded-[32px] shadow-2xl border border-white/50 overflow-hidden flex flex-col lg:flex-row"
      >
        {/* Left Side: Camera Check */}
        <div className="flex-1 p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-white/20">
          <div className="mb-8">
            <h1 className="text-2xl font-black text-slate-800 mb-2">System Check</h1>
            <p className="text-slate-500">Ensure your environment is ready for {username}.</p>
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-inner border-[4px] border-white/50">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="h-full w-full object-cover scale-x-[-1]"
            />
            {/* Status Badge */}
            <div className="absolute top-4 left-4">
              <div className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md border flex items-center gap-2
                ${isCameraReady
                  ? "bg-emerald-500/20 text-emerald-600 border-emerald-500/30"
                  : "bg-red-500/20 text-red-500 border-red-500/30"
                }`}>
                <div className={`w-2 h-2 rounded-full ${isCameraReady ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                {status}
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3">
            <StatusIndicator icon={Camera} label="Camera" value={isCameraReady ? "OK" : "Err"} active={isCameraReady} />
            <StatusIndicator icon={Mic} label="Audio" value={isCameraReady ? "OK" : "Err"} active={isCameraReady} />
            <StatusIndicator icon={Wifi} label="Net" value="Stable" active={true} />
          </div>
        </div>

        {/* Right Side: Agreement */}
        <div className="flex-1 p-8 lg:p-12 bg-white/40 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Shield className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">Exam Integrity</span>
            </div>
            
            <h2 className="text-xl font-bold text-slate-800 mb-4">Before you begin</h2>
            <div className="space-y-4 mb-8">
              <div className="flex gap-4 p-4 rounded-xl bg-white/60 border border-white/50">
                <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
                <p className="text-sm text-slate-600 leading-relaxed">
                  Your session will be monitored by AI. Please ensure you are in a quiet room with good lighting. 
                  Switching tabs is strictly prohibited.
                </p>
              </div>
            </div>

            <div className="space-y-4">
                <label className="flex items-start gap-3 p-4 rounded-xl border border-transparent hover:border-blue-200 hover:bg-blue-50/50 transition-all cursor-pointer">
                  <Checkbox
                    checked={agreed}
                    onCheckedChange={(v) => setAgreed(v === true)}
                    className="mt-1"
                  />
                  <div className="text-sm text-slate-600">
                    <span className="font-bold text-slate-800 block mb-1">I agree to the terms</span>
                    I understand that my camera and microphone will be recorded for proctoring purposes.
                  </div>
                </label>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <Button
              size="lg"
              disabled={!agreed || !isCameraReady}
              // Pass the username to the actual exam page
              onClick={() => navigate("/student", { state: { username: username } })}
              className={`w-full sm:w-auto gap-2 text-md font-bold transition-all shadow-lg shadow-blue-500/20
                ${agreed && isCameraReady
                  ? "bg-blue-600 hover:bg-blue-700 text-white" 
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
            >
              Start Examination
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}