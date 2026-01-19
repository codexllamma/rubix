import React from "react";
import { Link, useNavigate } from "react-router-dom";



const StudentNavbar = ({ isConnected }) => {
 return (
    <div className="fixed top-0 left-0 right-0 z-50 w-full">
      <nav className="w-full h-[60px] flex items-center justify-between px-8 bg-white border-b border-slate-200">
        
        
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-slate-100">
            🛡️
          </div>
          <span className="text-sm font-bold text-slate-900">
            Rubix<span className="text-blue-600">AI</span>
          </span>
        </div>

        
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span
            className={`h-2 w-2 rounded-full ${
              isConnected ? "bg-emerald-500 animate-pulse" : "bg-red-500"
            }`}
          />
          <span
            className={`${
              isConnected ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {isConnected ? "Connected" : "Disconnected"}
          </span>
        </div>

      </nav>
    </div>
  );
};

export default StudentNavbar;

