import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Mic,
  Wifi,
  Shield,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Monitor,
  Smartphone,
  UserX,
  Lightbulb,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

// --- Components ---

// A single item in the system diagnostic list
function DiagnosticItem({ icon: Icon, label, status, delay }) {
  const isReady = status === "ready";
  const isError = status === "error";

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
        isReady
          ? "bg-emerald-50/50 border-emerald-200"
          : isError
          ? "bg-red-50/50 border-red-200"
          : "bg-slate-50 border-slate-200"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`p-2 rounded-full ${
            isReady ? "bg-emerald-100 text-emerald-600" : isError ? "bg-red-100 text-red-600" : "bg-slate-200 text-slate-500"
          }`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-sm font-semibold text-slate-700">{label}</span>
      </div>
      <div>
        {isReady && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
        {isError && <XCircle className="h-5 w-5 text-red-500" />}
        {status === "checking" && (
          <div className="h-4 w-4 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin" />
        )}
      </div>
    </motion.div>
  );
}

// A single rule item in the right panel
function ProtocolItem({ icon: Icon, title, description }) {
  return (
    <div className="flex gap-4 items-start">
      <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h4 className="text-sm font-bold text-slate-800">{title}</h4>
        <p className="text-xs text-slate-500 leading-relaxed mt-1">{description}</p>
      </div>
    </div>
  );
}

export default function TestingRules() {
  const videoRef = useRef(null);
  // Status states for different checks
  const [cameraStatus, setCameraStatus] = useState("checking");
  const [micStatus, setMicStatus] = useState("checking");
  const [netStatus, setNetStatus] = useState("checking");
  
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const username = location.state?.username || "Student";

  const isSystemReady = cameraStatus === "ready" && micStatus === "ready" && netStatus === "ready";

  useEffect(() => {
    // Simulate network check
    setTimeout(() => setNetStatus("ready"), 1500);

    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480, frameRate: 30 }, audio: true })
      .then((stream) => {
        if (videoRef.current) videoRef.current.srcObject = stream;
        // Artificial delay for "scanning" effect
        setTimeout(() => {
            setCameraStatus("ready");
            setMicStatus("ready");
        }, 800)
      })
      .catch((err) => {
        console.error("Media Error:", err);
        setCameraStatus("error");
        setMicStatus("error");
      });

    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-4 lg:p-8 font-sans overflow-hidden">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] bg-blue-200/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-200/30 rounded-full blur-[120px]" />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="w-full max-w-6xl bg-white/80 backdrop-blur-2xl rounded-[32px] shadow-2xl border border-white/50 overflow-hidden flex flex-col lg:flex-row"
      >
        {/* --- Left Side: System Diagnostics --- */}
        <div className="w-full lg:w-[45%] p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-slate-100 bg-slate-50/50 relative">
          
          <motion.div variants={itemVariants} className="mb-6">
            <div className="flex items-center gap-2 mb-2">
               <Monitor className="h-5 w-5 text-blue-600" />
               <h1 className="text-xl font-black text-slate-800 uppercase tracking-wide">System Diagnostics</h1>
            </div>
            <p className="text-sm text-slate-500">Verifying environment for <span className="font-semibold text-blue-600">{username}</span>.</p>
          </motion.div>

          {/* Video Feed with Overlay */}
          <motion.div variants={itemVariants} className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-900 shadow-lg border-4 border-white">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`h-full w-full object-cover scale-x-[-1] transition-opacity duration-500 ${isSystemReady ? 'opacity-100' : 'opacity-50'}`}
            />
            
            {/* Scanning Overlay Animation */}
            {!isSystemReady && (
                <div className="absolute inset-0 bg-slate-900/40 flex flex-col items-center justify-center">
                    <div className="h-10 w-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-3"></div>
                    <p className="text-white font-semibold tracking-wider text-sm animate-pulse">INITIALIZING HARDWARE...</p>
                </div>
            )}

            {/* Live Indicator */}
            <AnimatePresence>
              {isSystemReady && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  className="absolute top-4 left-4 bg-red-500/90 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-2 shadow-sm"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                  </span>
                  LIVE FEED ACTIVE
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Diagnostic Checklist */}
          <motion.div variants={itemVariants} className="mt-6 space-y-3">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Required Checks</h3>
             <div className="space-y-2 bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
                <DiagnosticItem icon={Camera} label="Video Input Source" status={cameraStatus} delay={0.2} />
                <DiagnosticItem icon={Mic} label="Audio Input Source" status={micStatus} delay={0.3} />
                <DiagnosticItem icon={Wifi} label="Network Stability" status={netStatus} delay={0.4} />
                <DiagnosticItem icon={Globe} label="Browser Compatibility" status="ready" delay={0.5} />
             </div>
          </motion.div>

           {/* Pro Tip */}
           <motion.div variants={itemVariants} className="mt-6 flex gap-3 bg-blue-50 p-4 rounded-xl border border-blue-100">
              <Lightbulb className="h-5 w-5 text-blue-500 shrink-0" />
              <p className="text-xs text-blue-700 font-medium leading-relaxed">
                  <span className="font-bold">Pro Tip:</span> Ensure your face is fully visible and well-lit. Avoid strong backlighting from windows.
              </p>
           </motion.div>
        </div>


        {/* --- Right Side: Protocols & Agreement --- */}
        <div className="flex-1 p-8 lg:p-10 flex flex-col justify-between bg-white/40">
          <div>
            <motion.div variants={itemVariants} className="flex items-center gap-2 mb-8">
              <div className="h-8 w-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                 <h2 className="text-lg font-black text-slate-800 uppercase tracking-wide">Pre-Exam Protocols</h2>
                 <p className="text-sm text-slate-500">Mandatory compliance required.</p>
              </div>
            </motion.div>

            {/* Rules List */}
            <motion.div variants={itemVariants} className="space-y-6 mb-8 pl-2">
              <ProtocolItem 
                 icon={Monitor} 
                 title="Full Screen Monitoring" 
                 description="The exam will run in full-screen mode. Exiting or switching tabs will be flagged as a violation." 
              />
              <ProtocolItem 
                 icon={Smartphone} 
                 title="No Secondary Devices" 
                 description="Phones, tablets, and smartwatches must be powered off and removed from the desk area." 
              />
              <ProtocolItem 
                 icon={UserX} 
                 title="Zero Tolerance Policy" 
                 description="No other individuals are allowed in the room. Talking or looking away frequently is prohibited." 
              />
              <ProtocolItem 
                 icon={AlertTriangle} 
                 title="AI Surveillance" 
                 description="Your session is continuously analyzed by AI for suspicious behavior patterns." 
              />
            </motion.div>
          </div>

          <motion.div variants={itemVariants} className="space-y-6">
            {/* Professional Agreement Card (The "Tick Icon" Request) */}
            <div
              onClick={() => setAgreed(!agreed)}
              className={`group relative p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 shadow-sm
                ${agreed 
                  ? "bg-emerald-50 border-emerald-500 shadow-md" 
                  : "bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                }`}
            >
              <div className="flex items-start gap-4">
                {/* The Tick Icon */}
                <div className={`shrink-0 mt-1 transition-all duration-300 ${agreed ? 'scale-110' : 'scale-100 grayscale opacity-50 group-hover:opacity-100 group-hover:grayscale-0'}`}>
                   <CheckCircle2 className={`h-8 w-8 ${agreed ? "text-emerald-600" : "text-blue-500"}`} />
                </div>
                <div>
                  <h3 className={`text-md font-bold transition-colors ${agreed ? "text-emerald-800" : "text-slate-800"}`}>
                    I Acknowledge & Agree
                  </h3>
                  <p className={`text-sm leading-relaxed mt-1 transition-colors ${agreed ? "text-emerald-700" : "text-slate-500"}`}>
                    I understand that my entire session will be recorded. I confirm my environment meets the stated protocols and agree to the terms of service.
                  </p>
                </div>
              </div>
              {agreed && (
                 <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-2 -right-2 bg-emerald-500 text-white p-1 rounded-full shadow-lg">
                   <CheckCircle2 className="h-4 w-4" />
                 </motion.div>
              )}
            </div>


            <div className="flex justify-end">
              <Button
                size="lg"
                disabled={!agreed || !isSystemReady}
                onClick={() => navigate("/student", { state: { username: username } })}
                className={`w-full sm:w-auto h-14 px-8 gap-3 text-md font-bold transition-all rounded-xl shadow-lg
                  ${agreed && isSystemReady
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-500/30 scale-100"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed opacity-70 grayscale"
                  }`}
              >
                {isSystemReady ? "Start Examination" : "Awaiting System Check..."}
                <ArrowRight className={`h-5 w-5 ${agreed && isSystemReady ? 'animate-pulse' : ''}`} />
              </Button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}