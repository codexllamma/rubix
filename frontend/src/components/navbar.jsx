import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ isConnected }) => {
  const navigate = useNavigate();

  return (
    <nav className="h-[70px] bg-slate-900 border-b border-slate-800 px-8 shadow-md text-white grid grid-cols-[1fr_auto_1fr] items-center">
      
      {/* 1. LEFT: Branding */}
      <div className="flex justify-start">
        <Link to="/" className="flex items-center gap-3 no-underline">
          <div className="text-2xl flex items-center">🛡️</div>
          <h1 className="text-xl font-extrabold m-0 leading-none text-white tracking-tighter">
            Rubix<span className="text-blue-400">AI</span>
          </h1>
        </Link>
      </div>

      {/* 2. CENTER: Menu */}
      <div className="flex items-center justify-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
        <Link 
          to="/student" 
          className="text-slate-400 text-[13px] font-semibold px-4 py-2 rounded-lg transition-colors hover:text-white hover:bg-white/10 leading-[1.2]"
        >
          Student
        </Link>
        <Link 
          to="/proctor" 
          className="text-slate-400 text-[13px] font-semibold px-4 py-2 rounded-lg transition-colors hover:text-white hover:bg-white/10 leading-[1.2]"
        >
          Proctor
        </Link>
      </div>
      
      {/* 3. RIGHT: Controls */}
      <div className="flex justify-end items-center gap-4">
        
        {/* Connection Status Pill */}
        <div className={`
          h-8 flex items-center gap-2.5 px-3.5 rounded-full text-xs font-bold whitespace-nowrap border
          ${isConnected 
            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-600 shadow-[0_0_15px_rgba(5,150,105,0.2)]' 
            : 'bg-red-600/20 text-red-400 border-red-700'
          }
        `}>
          {/* Status Dot with Ping Animation */}
          <div className="relative flex h-2 w-2">
            {isConnected && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? 'bg-emerald-400' : 'bg-current'}`}></span>
          </div>
          
          {isConnected ? "System Online" : "Disconnected"}
        </div>

        {/* Sign Out Button */}
        <button 
          onClick={() => navigate('/')} 
          className="h-8 bg-transparent border border-slate-700 text-slate-300 px-4 rounded-lg text-[13px] font-semibold transition-colors hover:border-red-500 hover:text-red-500 hover:bg-red-500/5 cursor-pointer"
        >
          Sign Out
        </button>
      </div>
      
    </nav>
  );
};

export default Navbar;