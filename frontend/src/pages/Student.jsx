import React, { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  AlertCircle, 
  Eye, 
  MonitorX, 
  Users, 
  Smartphone, 
  ArrowRight, 
  FileText, 
  Camera, 
  CheckCircle2, 
  ShieldCheck 
} from "lucide-react";

// --- Components ---

function RuleItem({ icon: Icon, title, desc }) {
  return (
    <div className="flex items-start gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
      <div className="h-10 w-10 rounded-lg bg-slate-50 border border-slate-100 group-hover:bg-blue-50 group-hover:border-blue-100 flex items-center justify-center shrink-0 transition-colors text-slate-400 group-hover:text-blue-600">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h4 className="text-sm font-bold text-slate-700 group-hover:text-blue-700 transition-colors">{title}</h4>
        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

const Student = () => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  
  const [cameraStatus, setCameraStatus] = useState("Initializing camera...");
  const [cameraReady, setCameraReady] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const username = location.state?.username || "Student";

  // --- Camera Logic ---
  useEffect(() => {
    let mounted = true;

    const startPreview = async () => {
      try {
        setCameraStatus("Requesting access...");
        
        // Higher resolution for the larger preview
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
          audio: true, 
        });

        if (!mounted) return;

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = async () => {
            try {
              await videoRef.current.play();
              setCameraStatus("Camera Active");
              setCameraReady(true);
            } catch (e) {
              console.error("Preview play failed:", e);
              setCameraStatus("Camera preview failed");
            }
          };
        }
      } catch (err) {
        console.error("Camera error:", err);
        setCameraStatus("Camera access denied");
        setCameraReady(false);
      }
    };

    startPreview();

    return () => {
      mounted = false;
      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
        }
      } catch {}
    };
  }, []);

  const handleProceed = () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    } catch {}
    navigate("/exam-paper", { state: { username } });
  };

  // --- Animation Variants ---
  const containerVariants = {
    hidden: { opacity: 0, scale: 0.98 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans text-slate-900 flex flex-col items-center justify-center p-4 lg:p-8">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] bg-blue-100/50 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-100/50 rounded-full blur-[100px]" />
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        // THE ONE BIG CARD
        className="relative z-10 w-full max-w-[1400px] bg-white rounded-[2.5rem] shadow-2xl border border-white/50 overflow-hidden flex flex-col md:h-[85vh] min-h-[700px]"
      >
        
        {/* Card Header Area */}
        <div className="px-8 pt-8 pb-4 flex justify-between items-start md:items-center">
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">System Check</h1>
              <p className="text-slate-400 font-medium text-sm mt-1">Ensure your environment is secure.</p>
            </div>

            {/* Status Badge */}
            <div className={`px-4 py-2 rounded-full border text-xs font-bold flex items-center gap-2 transition-colors ${
              cameraReady 
              ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
              : "bg-amber-50 text-amber-600 border-amber-100"
            }`}>
              <div className={`w-2 h-2 rounded-full ${cameraReady ? "bg-emerald-500" : "bg-amber-500"} animate-pulse`} />
              {cameraStatus}
            </div>
        </div>

        {/* Unified Content Area - One Flex Row */}
        <div className="flex-1 flex flex-col md:flex-row p-6 pt-2 gap-6 lg:gap-10">
          
          {/* LEFT: Camera Feed (Directly on the white card) */}
          <div className="flex-1 flex flex-col h-full rounded-3xl overflow-hidden bg-slate-900 relative group">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className={`w-full h-full object-cover scale-x-[-1] transition-opacity duration-700 ${cameraReady ? 'opacity-100' : 'opacity-30'}`} 
              />
              
              {/* Camera Overlays */}
              {cameraReady ? (
                  <div className="absolute inset-0 pointer-events-none">
                    {/* Subtle corners */}
                    <div className="absolute top-6 left-6 w-12 h-12 border-t-2 border-l-2 border-white/20 rounded-tl-2xl" />
                    <div className="absolute top-6 right-6 w-12 h-12 border-t-2 border-r-2 border-white/20 rounded-tr-2xl" />
                    <div className="absolute bottom-6 left-6 w-12 h-12 border-b-2 border-l-2 border-white/20 rounded-bl-2xl" />
                    <div className="absolute bottom-6 right-6 w-12 h-12 border-b-2 border-r-2 border-white/20 rounded-br-2xl" />
                    
                    {/* Live Indicator */}
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/40 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-bold text-white tracking-widest flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                      LIVE FEED
                    </div>
                  </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="h-10 w-10 border-4 border-white/10 border-t-white rounded-full animate-spin mb-4" />
                    <p className="text-white/40 text-xs font-bold tracking-widest">CONNECTING...</p>
                </div>
              )}

              {/* Note inside the video area at bottom */}
              <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                  <div className="flex items-center gap-2 text-white/70">
                    <Camera className="h-4 w-4" />
                    <span className="text-xs font-medium">AI Face Detection Active</span>
                  </div>
              </div>
          </div>

          {/* RIGHT: Rules & Action (Directly on the white card, no extra container) */}
          <div className="w-full md:w-[380px] lg:w-[420px] flex flex-col justify-between">
            
            {/* Rules Section */}
            <div>
               <div className="flex items-center gap-2 mb-4">
                  <ShieldCheck className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-lg font-bold text-slate-800">Exam Protocols</h3>
               </div>
               
               <div className="grid gap-1">
                  <RuleItem icon={MonitorX} title="No Tab Switching" desc="Focus is monitored continuously." />
                  <RuleItem icon={Eye} title="Eye Tracking" desc="Keep gaze within screen boundaries." />
                  <RuleItem icon={Users} title="Room Scan" desc="Ensure no unauthorized persons." />
                  <RuleItem icon={Smartphone} title="No Devices" desc="Phones must be out of reach." />
               </div>
            </div>

            {/* Bottom Action Section */}
            <div className="mt-8 md:mt-0 pt-6 border-t border-slate-100 mb-[55px]">
                <h3 className="text-base font-bold text-slate-900 mb-1">Ready to Start?</h3>
                <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                  By clicking Start, you consent to video monitoring for the duration of the exam.
                </p>

                <button
                  onClick={handleProceed}
                  disabled={!cameraReady}
                  /* Obsidian Style */
                  className={`group w-full py-4 px-6 rounded-2xl font-bold text-sm flex items-center justify-between transition-all duration-300 border
                  ${cameraReady 
                    ? "bg-slate-950/95 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),inset_0_10px_20px_-10px_rgba(255,255,255,0.05),0_15px_35px_-5px_rgba(0,0,0,0.5)] border-white/10 hover:bg-slate-900/90 hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.3),inset_0_10px_20px_-10px_rgba(255,255,255,0.1),0_20px_40px_-5px_rgba(0,0,0,0.6)] hover:-translate-y-0.5" 
                    : "bg-slate-100 text-slate-400 border-transparent cursor-not-allowed"
                  }`}
                >
                  <span className="flex flex-col items-start text-left">
                    <span className="block">{cameraReady ? "Start Examination" : "Please wait..."}</span>
                    <span className="text-[10px] font-normal opacity-50">{cameraReady ? "Session ID: #882-1X" : "Checking hardware"}</span>
                  </span>
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center transition-colors ${cameraReady ? "bg-white/10 group-hover:bg-white/15" : "bg-transparent"}`}>
                    <ArrowRight className={`h-5 w-5 ${cameraReady ? "group-hover:translate-x-1 transition-transform" : ""}`} />
                  </div>
                </button>
            </div>

          </div>

        </div>

      </motion.div>
    </div>
  );
};

export default Student;