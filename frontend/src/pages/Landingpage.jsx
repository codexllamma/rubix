import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, ArrowRight } from 'lucide-react';
import LoginPage from './login'; 
import FaceTexture from '../assets/istockphoto-1076840934-612x612.jpg';

// --- SCI-FI COLOR GLITCH VARIANT ---
const colorGlitchVariant = {
  rest: {
    textShadow: "0px 0px 0px rgba(0,0,0,0)",
    filter: "hue-rotate(0deg) contrast(1)",
    x: 0
  },
  hover: {
    // 1. RGB SPLIT: Create offset shadows in Cyan and Magenta
    textShadow: [
      "2px 0px #00ffff, -2px 0px #ff00ff", // Cyan right, Magenta left
      "-2px 0px #ff0000, 2px 0px #0000ff", // Red left, Blue right
      "0px 0px 0px rgba(0,0,0,0)",         // Normal
    ],
    // 2. COLOR CYCLE: Rapidly shift the gradient hues
    filter: [
      "hue-rotate(0deg) contrast(1)",
      "hue-rotate(90deg) contrast(1.2)",   // Shift blues to purples
      "hue-rotate(0deg) contrast(1)",
      "hue-rotate(180deg) contrast(1.2)",  // Shift blues to oranges
    ],
    // 3. MICRO-SHAKE: Very subtle x-axis movement for stability loss
    x: [0, -1, 1, 0],
    transition: {
      duration: 0.25,      // Fast cycle for "glitch" feel
      repeat: Infinity,
      repeatType: "reverse", // Snaps back and forth
    },
  },
};

const Landingpage = () => {
  const [loadingStep, setLoadingStep] = useState('locked'); 
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => setLoadingStep('unlocking'), 1500);
    const timer2 = setTimeout(() => setLoadingStep('complete'), 3000);
    return () => { clearTimeout(timer1); clearTimeout(timer2); };
  }, []);

  return (
    <div className="min-h-screen w-full bg-slate-200 relative overflow-hidden font-sans text-slate-900 selection:bg-blue-200">
      
      {/* 2. SHARED BACKGROUND */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-blue-400/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-400/20 rounded-full blur-[100px] mix-blend-multiply animate-pulse-slow delay-1000" />
        
        <div 
            className="absolute inset-0 w-full h-full z-0 opacity-30 mix-blend-multiply"
            style={{
                backgroundImage: `url(${FaceTexture})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                filter: 'grayscale(100%) contrast(120%)'
            }}
        />
      </div>

      <AnimatePresence mode='wait'>
        
        {/* --- SCENE 1: THE VAULT LOCK (Loading) --- */}
        {loadingStep !== 'complete' && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-200/90 backdrop-blur-3xl"
            exit={{ opacity: 0, scale: 1.2, filter: "blur(20px)" }}
            transition={{ duration: 1 }}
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
      </AnimatePresence>

      {/* --- SCENE 2: THE LANDING HERO --- */}
      {loadingStep === 'complete' && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: showLogin ? 0.3 : 1, filter: showLogin ? "blur(10px)" : "blur(0px)" }} 
          transition={{ duration: 0.8 }}
          className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center"
        >
          <div className="max-w-4xl flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/40 border border-white/60 shadow-sm mb-8 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-600 tracking-wider">SYSTEM SECURE</span>
            </div>
            
            {/* --- GLITCH LOGO IMPLEMENTATION --- */}
            <motion.h1 
              initial="rest"
              whileHover="hover"
              className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter mb-6 leading-[0.9] cursor-default relative"
            >
               <motion.span 
                 variants={colorGlitchVariant} 
                 className="inline-block relative z-10"
               >
                  Rubix<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">AI</span>
               </motion.span>
            </motion.h1>
            {/* ---------------------------------- */}
            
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

      {/* --- SCENE 3: THE LOGIN OVERLAY --- */}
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