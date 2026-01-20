import React from "react";
import { motion } from "framer-motion";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import {
  History,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Calendar,
  MoreVertical,
  Filter
} from "lucide-react";

// --- Animation Variants ---
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 80, damping: 15 } }
};

// --- History Item Component ---
const HistoryItem = ({ title, code, date, time, duration, status }) => {
  const getStatusStyle = (s) => {
    switch (s) {
      case "Verified": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "Pending": return "bg-amber-100 text-amber-700 border-amber-200";
      case "Flagged": return "bg-rose-100 text-rose-700 border-rose-200";
      case "Missed": return "bg-slate-100 text-slate-500 border-slate-200";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  const getStatusIcon = (s) => {
    switch (s) {
      case "Verified": return <CheckCircle2 className="h-3 w-3" />;
      case "Flagged": return <AlertCircle className="h-3 w-3" />;
      case "Missed": return <XCircle className="h-3 w-3" />;
      default: return <Clock className="h-3 w-3" />;
    }
  };

  return (
    <motion.div 
      variants={itemVariants}
      className="relative pl-8 pb-8 group last:pb-0"
    >
      {/* Timeline Line */}
      <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-slate-200 group-last:hidden" />
      
      {/* Timeline Dot */}
      <div className={`absolute left-0 top-1.5 h-6 w-6 rounded-full border-4 border-[#F3F4F6] ${
        status === "Verified" ? "bg-emerald-500" : 
        status === "Flagged" ? "bg-rose-500" : 
        status === "Pending" ? "bg-amber-500" : "bg-slate-300"
      }`} />

      <div className="bg-white/60 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-bold text-slate-800 text-lg">{title}</h4>
            <span className="text-xs font-bold text-slate-400 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
              {code}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500 font-medium">
             <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {date}</span>
             <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {time} • {duration}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wide ${getStatusStyle(status)}`}>
            {getStatusIcon(status)}
            {status}
          </div>
          <button className="h-8 w-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-colors">
            <MoreVertical className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default function ExamHistory() {
  const historyData = [
    { title: "Calculus II - Final Exam", code: "MAT201", date: "Dec 18, 2025", time: "09:00 AM", duration: "120 min", status: "Verified" },
    { title: "Intro to Physics", code: "PHY101", date: "Dec 15, 2025", time: "02:00 PM", duration: "90 min", status: "Verified" },
    { title: "Computer Architecture", code: "CS304", date: "Dec 12, 2025", time: "10:00 AM", duration: "180 min", status: "Flagged" },
    { title: "English Composition", code: "ENG102", date: "Nov 30, 2025", time: "11:00 AM", duration: "60 min", status: "Verified" },
    { title: "Discrete Math Quiz", code: "MAT105", date: "Nov 15, 2025", time: "09:00 AM", duration: "45 min", status: "Missed" },
    { title: "Data Structures Midterm", code: "CS301", date: "Oct 20, 2025", time: "01:00 PM", duration: "90 min", status: "Verified" },
  ];

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden font-sans">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-purple-200/40 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-200/40 rounded-full blur-[100px]" />
      </div>

      <DashboardSidebar />

      <main className="flex-1 overflow-y-auto relative z-10">
        <motion.div
          className="p-8 lg:p-12 max-w-5xl mx-auto pb-24"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="flex items-center justify-between mb-10">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Exam History</h1>
              <p className="text-slate-500 font-medium">Log of all your attempted and scheduled sessions.</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white text-slate-600 font-bold text-sm rounded-xl shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors">
              <Filter className="h-4 w-4" /> Filter Log
            </button>
          </motion.div>

          {/* Timeline Container */}
          <div className="space-y-2">
            {historyData.map((item, index) => (
              <HistoryItem key={index} {...item} />
            ))}
          </div>

          <motion.div variants={itemVariants} className="mt-8 text-center">
            <button className="text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline">
              View Older Activity
            </button>
          </motion.div>

        </motion.div>
      </main>
    </div>
  );
}