import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = ({ isConnected }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Helper to determine active link style in the liquid menu
  const getLinkClass = (path) => {
    const isActive = location.pathname === path;
    const baseClass = "relative px-5 py-2.5 rounded-full text-[13px] font-bold transition-all duration-300 ease-out leading-[1.2] overflow-hidden group";
    
    if (isActive) {
      // Active state: Glowing liquid bubble
      return `${baseClass} text-white bg-gradient-to-b from-blue-500/40 to-blue-700/10 shadow-[0_4px_15px_rgba(59,130,246,0.3),inset_0_1px_1px_rgba(255,255,255,0.2)] border border-blue-400/30`;
    }
    // Inactive state: Subtle glass hook
    return `${baseClass} text-slate-400 hover:text-white hover:bg-white/5 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]`;
  };

  return (
    // Outer floating container for positioning
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center p-4">
      
      {/* THE 3D LIQUID GLASS NAVBAR */}
      <nav className={`
        w-full max-w-[1200px] h-[76px]
        grid grid-cols-[1fr_auto_1fr] items-center px-6
        rounded-3xl
        // Glassmorphism Base
        bg-slate-900/60 backdrop-blur-2xl
        // 3D Borders & Lighting (Top highlight, bottom shadow definition)
        border-t border-white/20 border-b border-black/30 border-x border-white/10
        // Deep 3D Shadow to lift it off the page
        shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.1)]
      `}>
        
        {/* 1. LEFT: Branding with depth */}
        <div className="flex justify-start relative z-10">
          <Link to="/" className="flex items-center gap-3 no-underline group">
            {/* 3D Icon container */}
            <div className="relative flex items-center justify-center w-10 h-10 bg-gradient-to-br from-slate-800 to-slate-950 rounded-xl border border-white/10 shadow-inner">
              <div className="text-2xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] transition-transform group-hover:scale-110">🛡️</div>
               {/* Subtle glow behind logo */}
              <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full -z-10 opacity-50 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <h1 className="text-xl font-extrabold m-0 leading-none text-white tracking-tighter drop-shadow-sm">
              Rubix<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-200 filter drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">AI</span>
            </h1>
          </Link>
        </div>

        {/* 2. CENTER: Liquid Menu Pill */}
        {/* This is an indented glass recess holding the links */}
        <div className="flex items-center justify-center gap-1 p-1.5 rounded-full bg-black/20 shadow-inner border-b border-white/5 backdrop-blur-md relative overflow-hidden">
           {/* Subtle light reflection across the pill */}
           <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
           
          <Link to="/student" className={getLinkClass('/student')}>
            Student
             {/* Hover shimmer effect */}
             <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-in-out"></div>
          </Link>
          <Link to="/proctor" className={getLinkClass('/proctor')}>
            Proctor
            <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-in-out"></div>
          </Link>
        </div>
        
        {/* 3. RIGHT: 3D Controls */}
        <div className="flex justify-end items-center gap-4 relative z-10">
          
          {/* 3D Status Jelly Bean */}
          <div className={`
            h-9 flex items-center gap-2.5 px-4 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-500
            backdrop-blur-md border shadow-lg
            ${isConnected 
              ? 'bg-gradient-to-b from-emerald-500/20 to-emerald-900/30 text-emerald-300 border-t-emerald-400/30 border-b-emerald-900/50 shadow-emerald-900/20' 
              : 'bg-gradient-to-b from-red-500/20 to-red-900/30 text-red-300 border-t-red-400/30 border-b-red-900/50 shadow-red-900/20'
            }
          `}>
            <div className="relative flex h-2.5 w-2.5">
              {isConnected && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50"></span>
              )}
              {/* Added inner shadow to dot for 3D look */}
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 shadow-sm ${isConnected ? 'bg-emerald-400 shadow-emerald-300/50' : 'bg-red-500 shadow-red-400/50'}`}></span>
            </div>
            <span className="drop-shadow-sm">{isConnected ? "System Online" : "Disconnected"}</span>
          </div>

          {/* 3D Glass Sign Out Button */}
          <button 
            onClick={() => navigate('/')} 
            className="
              h-9 px-5 rounded-xl text-[13px] font-bold transition-all duration-300
              bg-gradient-to-b from-white/10 to-white/5 text-slate-300
              border-t border-white/20 border-b border-black/20
              shadow-[0_4px_10px_rgba(0,0,0,0.1),inset_0_1px_1px_rgba(255,255,255,0.1)]
              hover:from-red-600/20 hover:to-red-900/30 hover:text-red-200 hover:border-red-400/30 hover:shadow-[0_8px_20px_-5px_rgba(220,38,38,0.3),inset_0_1px_1px_rgba(255,100,100,0.2)]
              active:scale-[0.98] active:shadow-inner
            "
          >
            Sign Out
          </button>
        </div>
        
      </nav>
    </div>
  );
};

export default Navbar;