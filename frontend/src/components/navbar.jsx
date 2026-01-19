import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = ({ isConnected }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Helper for the "Liquid" active state
  const getLinkClass = (path) => {
    const isActive = location.pathname === path;
    const baseClass = "relative px-6 py-2.5 rounded-full text-[13px] font-bold transition-all duration-500 ease-out overflow-hidden group";
    
    if (isActive) {
      // The "Glowing Liquid Bubble" look
      return `${baseClass} text-white bg-gradient-to-b from-blue-500/40 to-blue-700/10 shadow-[0_4px_15px_rgba(59,130,246,0.3),inset_0_1px_1px_rgba(255,255,255,0.2)] border border-blue-400/30`;
    }
    // Subtle glass hover
    return `${baseClass} text-slate-400 hover:text-white hover:bg-white/5`;
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 w-full">
      
      {/* FULL WIDTH LIQUID GLASS NAV */}
      <nav className={`
        w-full h-[76px]
        grid grid-cols-[1fr_auto_1fr] items-center px-10
        bg-black/40 backdrop-blur-2xl
        border-b border-white/10
        shadow-[0_15px_35px_rgba(0,0,0,0.4)]
      `}>
        
        {/* 1. LEFT: Branding with depth */}
        <div className="flex justify-start relative z-10">
          <Link to="/" className="flex items-center gap-3 no-underline group">
            <div className="relative flex items-center justify-center w-10 h-10 bg-gradient-to-br from-slate-800 to-slate-950 rounded-xl border border-white/10 shadow-inner">
              <div className="text-2xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] transition-transform group-hover:scale-110">🛡️</div>
              <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full -z-10 opacity-50 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <h1 className="text-xl font-extrabold m-0 leading-none text-white tracking-tighter">
              Rubix<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-200 filter drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">AI</span>
            </h1>
          </Link>
        </div>

        {/* 2. CENTER: Liquid Menu Pill */}
        <div className="flex items-center justify-center gap-2 p-1.5 rounded-full bg-black/40 shadow-inner border border-white/5 backdrop-blur-md relative overflow-hidden">
           <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
           
          <Link to="/student" className={getLinkClass('/student')}>
            <span className="relative z-10">Student</span>
            {/* Hover shimmer animation */}
            <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000"></div>
          </Link>

          <Link to="/proctor" className={getLinkClass('/proctor')}>
            <span className="relative z-10">Proctor</span>
            <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000"></div>
          </Link>
        </div>
        
        {/* 3. RIGHT: 3D Controls */}
        <div className="flex justify-end items-center gap-5">
          
          {/* 3D Status Jelly Bean */}
          <div className={`
            h-9 flex items-center gap-2.5 px-4 rounded-full text-[11px] uppercase tracking-wider font-black transition-all duration-500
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
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] ${isConnected ? 'bg-emerald-400' : 'bg-red-500'}`}></span>
            </div>
            <span className="drop-shadow-sm">{isConnected ? "System Online" : "Disconnected"}</span>
          </div>

          <button 
            onClick={() => navigate('/')} 
            className="
              h-9 px-5 rounded-xl text-[13px] font-bold transition-all duration-300
              bg-gradient-to-b from-white/10 to-white/5 text-slate-300
              border-t border-white/10 border-b border-black/40
              shadow-[0_4px_10px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.05)]
              hover:from-red-600/20 hover:to-red-900/40 hover:text-red-200 hover:border-red-400/30
              active:scale-95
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