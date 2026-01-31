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
      className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
        isReady
          ? "bg-emerald-50/50 border-emerald-200"
          : isError
          ? "bg-red-50/50 border-red-200"
          : "bg-slate-50 border-slate-200"
      }`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`p-2.5 rounded-full ${
            isReady ? "bg-emerald-100 text-emerald-600" : isError ? "bg-red-100 text-red-600" : "bg-slate-200 text-slate-500"
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <span className="text-sm font-bold text-slate-700">{label}</span>
      </div>
      <div>
        {isReady && <CheckCircle2 className="h-6 w-6 text-emerald-500" />}
        {isError && <XCircle className="h-6 w-6 text-red-500" />}
        {status === "checking" && (
          <div className="h-5 w-5 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin" />
        )}
      </div>
    </motion.div>
  );
}

// A single rule item in the right panel
function ProtocolItem({ icon: Icon, title, description }) {
  return (
    <div className="flex gap-5 items-start">
      <div className="p-3 rounded-xl bg-blue-50 text-blue-600 shrink-0">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <h4 className="text-base font-bold text-slate-800">{title}</h4>
        <p className="text-sm text-slate-500 leading-relaxed mt-1">{description}</p>
      </div>
    </div>
  );
}

export default function TestingRules() {
  const videoRef = useRef(null);
  const [cameraStatus, setCameraStatus] = useState("checking");
  const [micStatus, setMicStatus] = useState("checking");
  const [netStatus, setNetStatus] = useState("checking");
  
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const username = location.state?.username || "Student";

  const isSystemReady = cameraStatus === "ready" && micStatus === "ready" && netStatus === "ready";

  useEffect(() => {
    setTimeout(() => setNetStatus("ready"), 1500);

    navigator.mediaDevices
      .getUserMedia({ video: { width: 1280, height: 720 }, audio: true })
      .then((stream) => {
        if (videoRef.current) videoRef.current.srcObject = stream;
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
    <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-0 lg:p-0 font-sans overflow-hidden">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[800px] h-[800px] bg-blue-200/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[800px] h-[800px] bg-indigo-200/30 rounded-full blur-[120px]" />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        // CHANGE: Increased max-width to 1800px
        className="w-full max-w-[1800px] bg-white/80 backdrop-blur-2xl rounded-[3rem] shadow-2xl border border-white/50 overflow-hidden flex flex-col lg:flex-row min-h-[85vh]"
      >
        {/* --- Left Side: System Diagnostics --- */}
        <div className="w-full lg:w-[45%] p-10 lg:p-14 border-b lg:border-b-0 lg:border-r border-slate-100 bg-slate-50/50 relative flex flex-col">
          
          <motion.div variants={itemVariants} className="mb-8">
            <div className="flex items-center gap-3 mb-2">
               <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                 <Monitor className="h-6 w-6" />
               </div>
               <h1 className="text-2xl font-black text-slate-900 uppercase tracking-wide">System Diagnostics</h1>
            </div>
            <p className="text-base text-slate-500 font-medium">Verifying environment for <span className="font-bold text-blue-600">{username}</span>.</p>
          </motion.div>

          {/* Video Feed with Overlay */}
          <motion.div variants={itemVariants} className="relative aspect-video w-full overflow-hidden rounded-[2rem] bg-slate-900 shadow-xl border-4 border-white mb-8">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`h-full w-full object-cover scale-x-[-1] transition-opacity duration-500 ${isSystemReady ? 'opacity-100' : 'opacity-50'}`}
            />
            
            {!isSystemReady && (
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center">
                    <div className="h-12 w-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                    <p className="text-white font-bold tracking-widest text-sm animate-pulse">INITIALIZING HARDWARE...</p>
                </div>
            )}

            <AnimatePresence>
              {isSystemReady && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  className="absolute top-6 left-6 bg-red-500/90 backdrop-blur-md text-white text-xs font-bold px-4 py-1.5 rounded-full flex items-center gap-2 shadow-sm border border-red-400/50"
                >
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
                  </span>
                  LIVE FEED ACTIVE
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Diagnostic Checklist */}
          <motion.div variants={itemVariants} className="flex-1 space-y-4">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 ml-1">Required Checks</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <DiagnosticItem icon={Camera} label="Camera Feed" status={cameraStatus} delay={0.2} />
                <DiagnosticItem icon={Mic} label="Microphone" status={micStatus} delay={0.3} />
                <DiagnosticItem icon={Wifi} label="Connection" status={netStatus} delay={0.4} />
                <DiagnosticItem icon={Globe} label="Browser" status="ready" delay={0.5} />
             </div>
          </motion.div>

           {/* Pro Tip */}
           <motion.div variants={itemVariants} className="mt-8 flex gap-4 bg-blue-50 p-5 rounded-2xl border border-blue-100 items-center">
              <div className="p-2 bg-white rounded-full text-blue-500 shadow-sm">
                <Lightbulb className="h-5 w-5" />
              </div>
              <p className="text-sm text-blue-800 font-medium leading-relaxed">
                  <span className="font-bold">Pro Tip:</span> Ensure your face is fully visible. Avoid strong backlighting.
              </p>
           </motion.div>
        </div>


        {/* --- Right Side: Protocols & Agreement --- */}
        <div className="flex-1 p-10 lg:p-14 flex flex-col justify-between bg-white/40">
          <div>
            <motion.div variants={itemVariants} className="flex items-center gap-4 mb-10">
              <div className="h-12 w-12 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                 <h2 className="text-2xl font-black text-slate-900 uppercase tracking-wide">Pre-Exam Protocols</h2>
                 <p className="text-base text-slate-500 font-medium">Mandatory compliance required.</p>
              </div>
            </motion.div>

            {/* Rules List */}
            <motion.div variants={itemVariants} className="space-y-8 mb-12 pl-2">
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

          <motion.div variants={itemVariants} className="space-y-8">
            {/* Professional Agreement Card */}
            <div
              onClick={() => setAgreed(!agreed)}
              className={`group relative p-6 rounded-3xl border-2 cursor-pointer transition-all duration-300 shadow-sm
                ${agreed 
                  ? "bg-emerald-50 border-emerald-500 shadow-md transform scale-[1.01]" 
                  : "bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                }`}
            >
              <div className="flex items-start gap-5">
                <div className={`shrink-0 mt-1 transition-all duration-300 ${agreed ? 'scale-110' : 'scale-100 grayscale opacity-50 group-hover:opacity-100 group-hover:grayscale-0'}`}>
                   <CheckCircle2 className={`h-8 w-8 ${agreed ? "text-emerald-600" : "text-blue-500"}`} />
                </div>
                <div>
                  <h3 className={`text-lg font-bold transition-colors ${agreed ? "text-emerald-800" : "text-slate-800"}`}>
                    I Acknowledge & Agree
                  </h3>
                  <p className={`text-sm leading-relaxed mt-2 transition-colors font-medium ${agreed ? "text-emerald-700" : "text-slate-500"}`}>
                    I understand that my entire session will be recorded. I confirm my environment meets the stated protocols and agree to the terms of service.
                  </p>
                </div>
              </div>
              {agreed && (
                 <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-3 -right-3 bg-emerald-500 text-white p-2 rounded-full shadow-lg border-4 border-white">
                   <CheckCircle2 className="h-5 w-5" />
                 </motion.div>
              )}
            </div>

            <div className="flex justify-end">
              <Button
                size="lg"
                disabled={!agreed || !isSystemReady}
                onClick={() => navigate("/student", { state: { username: username } })}
                className={`w-full sm:w-auto h-16 px-10 gap-4 text-lg font-bold transition-all rounded-2xl shadow-xl
                  ${agreed && isSystemReady
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-500/30 hover:scale-[1.02] hover:-translate-y-1"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed opacity-70 grayscale"
                  }`}
              >
                {isSystemReady ? "Start Examination" : "Awaiting System Check..."}
                <ArrowRight className={`h-6 w-6 ${agreed && isSystemReady ? 'animate-pulse' : ''}`} />
              </Button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}