import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Settings,
  History,
  LogOut,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "../context/UserContext"; // 1. Import the Context Hook

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: FileText, label: "Exam Results", href: "/results" },
  { icon: Settings, label: "Profile Settings", href: "/settings" },
  { icon: History, label: "Exam History", href: "/history" },
];

export function DashboardSidebar() {
  // 2. Consume global user data instead of Props
  const { user } = useUser(); 
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);

  // Fallback if context is loading or empty (optional safety)
  const displayName = user?.name || "Student";

  const getInitials = (name) => {
    if (!name) return "ST";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <motion.aside
      initial={{ width: "80px" }}
      animate={{ width: expanded ? "280px" : "80px" }}
      transition={{ type: "spring", stiffness: 200, damping: 25, mass: 0.8 }} 
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className={cn(
        "relative z-50 h-screen flex flex-col border-r border-white/20 bg-white/70 backdrop-blur-xl shadow-2xl overflow-hidden"
      )}
    >
      {/* Logo Area */}
      <div className="flex items-center gap-3 px-6 py-8 h-[88px] shrink-0">
        <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30 shrink-0">
           <span className="text-white font-bold text-lg">R</span>
        </div>
        <AnimatePresence mode="wait">
          {expanded && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 whitespace-nowrap"
            >
              RubixPRO
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* User Profile Pill */}
      <div className="px-4 mb-6 shrink-0">
        <div
          className={cn(
            "flex items-center gap-3 rounded-2xl bg-white/50 border border-white/40 p-2 shadow-sm transition-all",
            expanded ? "justify-start px-3" : "justify-center"
          )}
        >
          <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-tr from-blue-100 to-indigo-100 border border-white flex items-center justify-center text-blue-700 font-bold shadow-sm">
            {/* 3. Use dynamic initials based on global data */}
            {getInitials(displayName)}
          </div>

          <AnimatePresence mode="wait">
            {expanded && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col overflow-hidden whitespace-nowrap"
              >
                {/* 4. Display Global Name */}
                <span className="text-sm font-bold text-slate-700">
                  {displayName}
                </span>
                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                  Senior Student
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-2 overflow-hidden">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            // 5. Removed 'state={{ username }}' - No longer needed!
            <Link key={item.href} to={item.href}>
              <div
                className={cn(
                  "relative flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-200 group",
                  isActive
                    ? "bg-blue-50/80 text-blue-600 shadow-sm border border-blue-100"
                    : "text-slate-500 hover:bg-white/60 hover:text-slate-700"
                )}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5 shrink-0 transition-colors",
                    isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
                  )}
                />
                <AnimatePresence mode="wait">
                  {expanded && (
                    <motion.span
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -5 }}
                      transition={{ duration: 0.2 }}
                      className="text-sm font-medium whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                
                {/* Active Indicator Dot */}
                {isActive && expanded && (
                  <motion.div
                    layoutId="active-dot"
                    className="absolute right-3 w-1.5 h-1.5 rounded-full bg-blue-500"
                  />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/20 shrink-0">
        <Link to="/">
          <button
            className={cn(
              "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-rose-500 hover:bg-rose-50 transition-colors",
              !expanded && "justify-center"
            )}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <AnimatePresence mode="wait">
              {expanded && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="whitespace-nowrap"
                >
                  Sign Out
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </Link>
      </div>
    </motion.aside>
  );
}