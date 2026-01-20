import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, ArrowRight } from 'lucide-react';
import LoginPage from './login'; 
import FaceTexture from '../assets/istockphoto-1076840934-612x612.jpg';
import HeadRotationVideo from '../assets/HeadRotationVideo.mp4';

// --- GLITCH VARIANT FOR LOGO ---
const colorGlitchVariant = {
  rest: {
    textShadow: "0px 0px 0px rgba(0,0,0,0)",
    filter: "hue-rotate(0deg) contrast(1)",
    x: 0
  },
  hover: {
    textShadow: [
      "2px 0px #00ffff, -2px 0px #ff00ff",
      "-2px 0px #ff0000, 2px 0px #0000ff",
      "0px 0px 0px rgba(0,0,0,0)",
    ],
    filter: [
      "hue-rotate(0deg) contrast(1)",
      "hue-rotate(90deg) contrast(1.2)",
      "hue-rotate(0deg) contrast(1)",
      "hue-rotate(180deg) contrast(1.2)",
    ],
    x: [0, -1, 1, 0],
    transition: {
      duration: 0.25,
      repeat: Infinity,
      repeatType: "reverse",
    },
  },
};

const Landingpage = () => {
  const [loadingStep, setLoadingStep] = useState('locked'); 
  const [showLogin, setShowLogin] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    // 1. Wait 1.5s, then unlock
    const unlockTimer = setTimeout(() => {
        setLoadingStep('unlocking');
    }, 1500);

    // 2. Wait another 1.5s, then play video
    const videoTimer = setTimeout(() => {
        setLoadingStep('video');
    }, 3000);

    return () => { clearTimeout(unlockTimer); clearTimeout(videoTimer); };
  }, []);

  useEffect(() => {
    if (loadingStep === 'video' && videoRef.current) {
        videoRef.current.currentTime = 0;
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.log("Auto-play prevented:", error);
                setLoadingStep('complete');
            });
        }
    }
  }, [loadingStep]);

  // 3. SMART TRANSITION: Trigger much earlier for overlapping effect
  const handleTimeUpdate = () => {
    if (videoRef.current && loadingStep === 'video') {
        const timeLeft = videoRef.current.duration - videoRef.current.currentTime;
        
        // CHANGED: Trigger 2.5 seconds before video ends (was 1.5s)
        // This makes the content appear while the head is still turning.
        if (timeLeft < 2.5) {
            setLoadingStep('complete');
        }
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-200 relative overflow-hidden font-sans text-slate-900 selection:bg-blue-200">
      
      {/* LAYER 1: STATIC BACKGROUND */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-blue-400/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-400/20 rounded-full blur-[100px] mix-blend-multiply animate-pulse-slow delay-1000" />
        
        <motion.div 
            className="absolute inset-0 w-full h-full z-0 mix-blend-multiply"
            animate={{ 
                opacity: loadingStep === 'complete' ? 0.4 : 0.2 
            }}
            transition={{ duration: 2, ease: "easeInOut" }}
            style={{
                backgroundImage: `url(${FaceTexture})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                filter: 'grayscale(100%) contrast(120%)'
            }}
        />
      </div>

      {/* LAYER 2: FULLSCREEN VIDEO OVERLAY */}
      <AnimatePresence>
        {loadingStep === 'video' && (
            <motion.div 
                key="intro-video"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 2.0, ease: "easeInOut" } }} 
                // Using flex-center to ensure the video stays exactly in the middle
                className="fixed inset-0 z-40 bg-black flex items-center justify-center p-4" // Added p-4 as a safety buffer
            >
                <video
                    ref={videoRef}
                    src={HeadRotationVideo}
                    autoPlay 
                    muted    
                    playsInline
                    onTimeUpdate={handleTimeUpdate}
                    // FIX: Changed from w-full h-full to max-w/max-h
                    // This ensures the video keeps its aspect ratio and never overflows the screen width
                    className="max-w-full max-h-full w-auto h-auto object-contain shadow-2xl"
                />
            </motion.div>
        )}
      </AnimatePresence>

      {/* LAYER 3: UI CONTENT */}
      <AnimatePresence mode='wait'>
        {(loadingStep === 'locked' || loadingStep === 'unlocking') && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-200/90 backdrop-blur-3xl"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            key="lock-screen"
          >
            <div className="relative flex flex-col items-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ 
                  scale: loadingStep === 'unlocking' ? 1.1 : 1, 
                  opacity: 1,
                  rotate: loadingStep === 'unlocking' ? [0, -5, 5, 0] : 0 
                }}
                transition={{ duration: 0.5 }}
              >
                {loadingStep === 'locked' ? (
                  <Lock size={100} className="text-slate-800 drop-shadow-2xl" strokeWidth={1.5} />
                ) : (
                  <motion.div
                    initial={{ scale: 1 }}
                    animate={{ scale: 1.2, y: -20 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    <Unlock size={100} className="text-blue-600 drop-shadow-[0_0_40px_rgba(37,99,235,0.6)]" strokeWidth={1.5} />
                  </motion.div>
                )}
              </motion.div>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-8 text-slate-500 font-bold tracking-[0.3em] text-xs"
              >
                {loadingStep === 'locked' ? 'AUTHENTICATING ENVIRONMENT...' : 'ACCESS GRANTED'}
              </motion.p>
            </div>
          </motion.div>
        )}

        {loadingStep === 'complete' && (
          <motion.div 
            key="main-content"
            // Start slightly invisible and move up
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            animate={{ 
                opacity: showLogin ? 0.3 : 1, 
                y: 0, 
                filter: showLogin ? "blur(10px)" : "blur(0px)" 
            }} 
            // CHANGED: Fast entry (0.8s) so it "pops" up quickly once triggered
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center"
          >
            <div className="max-w-4xl flex flex-col items-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/40 border border-white/60 shadow-sm mb-8 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-600 tracking-wider">SYSTEM SECURE</span>
              </div>
              
              {/* --- GLITCH LOGO --- */}
              {/* CHANGE HERE: animate="hover" ensures it runs constantly */}
              <motion.h1 
                initial="rest"
                animate="hover" 
                className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter mb-6 leading-[0.9] cursor-default relative"
              >
                 <motion.span 
                   variants={colorGlitchVariant} 
                   className="inline-block relative z-10"
                 >
                    Rubix<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">AI</span>
                 </motion.span>
              </motion.h1>
              {/* ------------------- */}
              
              <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
                Next-generation proctoring powered by <br/>spatial intelligence.
              </p>

              <motion.button
                layout 
                initial={{ scale: 1, paddingLeft: "2rem", paddingRight: "2rem" }} 
                whileHover={{ 
                  scale: 1.05, 
                  paddingLeft: "3.5rem", 
                  paddingRight: "3.5rem" 
                }}
                whileTap={{ scale: 0.95 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 300, 
                  damping: 20 
                }}
                onClick={() => setShowLogin(true)}
                className="group relative inline-flex items-center justify-center gap-2 py-4 bg-slate-900 text-white rounded-full text-lg font-bold shadow-2xl shadow-blue-900/20 overflow-hidden"
              >
                <span className="relative z-10">Enter Portal</span>
                <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                
                <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-0" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLogin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm"
          >
            <div className="absolute inset-0" onClick={() => setShowLogin(false)} />
            <div className="relative z-10 scale-90 md:scale-100">
               <LoginPage /> 
            </div>
            <button 
              onClick={() => setShowLogin(false)}
              className="absolute top-8 right-8 text-slate-500 hover:text-slate-900 font-bold tracking-widest text-xs z-20"
            >
              CLOSE
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Landingpage;