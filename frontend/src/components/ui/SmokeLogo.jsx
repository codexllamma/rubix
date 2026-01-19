import React from 'react';
import { motion } from 'framer-motion';

const SmokeLogo = () => {
  return (
    <div className="relative flex items-center justify-center w-full h-32 overflow-hidden rounded-2xl">
      
      {/* LAYER 1: THE LOGO (Bottom Layer) */}
      <motion.div 
        initial={{ 
          opacity: 0, 
          filter: 'blur(15px)', 
          scale: 0.8,
          y: 20 // Added vertical float-up
        }}
        animate={{ 
          opacity: 1, 
          filter: 'blur(0px)', 
          scale: 1,
          y: 0
        }}
        transition={{ 
          duration: 3,
          delay: 1.2,
          ease: [0.23, 1, 0.32, 1] // Smooth out-back cubic bezier
        }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/40 border border-white/80 shadow-sm mb-3 backdrop-blur-xl">
          <span className="text-3xl drop-shadow-md">🛡️</span>
        </div>
        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
          Rubix<span className="text-blue-600">AI</span>
        </h2>
      </motion.div>

      {/* LAYER 2: THE IRIDESCENT SHIMMER (Inside the Glass) */}
      <motion.div 
        initial={{ x: '-100%' }}
        animate={{ x: '200%' }}
        transition={{ 
          duration: 2.5, 
          delay: 4, // Starts right after the smoke clears
          repeat: Infinity, 
          repeatDelay: 6 
        }}
        className="absolute inset-0 z-15 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 pointer-events-none"
      />

      {/* LAYER 3: THE LIQUID SMOKE (The Overlay) */}
      <motion.div
        initial={{ x: "40%" }}
        animate={{ x: "-180%" }} 
        transition={{ 
          duration: 5,
          ease: [0.4, 0, 0.2, 1],
        }}
        className="absolute inset-0 z-20 pointer-events-none flex items-center"
      >
        <div className="w-[400%] h-full flex items-center relative">
          <div className="absolute right-0 w-80 h-80 bg-white/80 rounded-full blur-[50px]" />
          <div className="absolute right-[15%] w-96 h-96 bg-white/40 rounded-full blur-[70px] backdrop-blur-3xl border border-white/20" />
          <div className="absolute right-[30%] w-[500px] h-32 bg-gradient-to-r from-transparent via-white/50 to-transparent rotate-[-15deg] blur-2xl" />
          <div className="absolute right-[50%] w-64 h-64 bg-white/10 rounded-full blur-[100px]" />
        </div>
      </motion.div>

      {/* LAYER 4: STATIC UNIFYING GLOW */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3.5, duration: 1 }}
        className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 via-white/10 to-transparent z-25 pointer-events-none" 
      />
    </div>
  );
};

export default SmokeLogo;