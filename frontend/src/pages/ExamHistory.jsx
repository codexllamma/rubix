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
  Filter,
  Search,
  Download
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
  const getStatusConfig = (s) => {
    switch (s) {
      case "Verified": return { 
        style: "bg-emerald-50 text-emerald-700 border-emerald-100", 
        icon: <CheckCircle2 className="h-4 w-4" />,
        dot: "bg-emerald-500"
      };
      case "Pending": return { 
        style: "bg-amber-50 text-amber-700 border-amber-100", 
        icon: <Clock className="h-4 w-4" />,
        dot: "bg-amber-500"
      };
      case "Flagged": return { 
        style: "bg-rose-50 text-rose-700 border-rose-100", 
        icon: <AlertCircle className="h-4 w-4" />,
        dot: "bg-rose-500"
      };
      case "Missed": return { 
        style: "bg-slate-50 text-slate-500 border-slate-200", 
        icon: <XCircle className="h-4 w-4" />,
        dot: "bg-slate-300"
      };
      default: return { style: "", icon: null, dot: "bg-slate-300" };
    }
  };

  const config = getStatusConfig(status);

  return (
    <motion.div 
      variants={itemVariants}
      className="relative pl-10 pb-8 group last:pb-0"
    >
      {/* Timeline Line */}
      <div className="absolute left-[13px] top-8 bottom-0 w-0.5 bg-slate-200 group-last:hidden" />
      
      {/* Timeline Dot */}
      <div className={`absolute left-0 top-3 h-7 w-7 rounded-full border-4 border-[#F3F4F6] shadow-sm z-10 ${config.dot}`} />

      <div className="bg-white/70 backdrop-blur-md border border-white/60 p-6 rounded-[2rem] shadow-sm hover:shadow-md transition-all group-hover:-translate-y-1">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* Main Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h4 className="font-bold text-slate-800 text-xl">{title}</h4>
              <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-lg shadow-sm">
                {code}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500 font-medium">
               <span className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-lg"><Calendar className="h-4 w-4 text-blue-500" /> {date}</span>
               <span className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-lg"><Clock className="h-4 w-4 text-amber-500" /> {time}</span>
               <span className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-lg"><History className="h-4 w-4 text-purple-500" /> {duration}</span>
            </div>
          </div>

          {/* Status & Actions */}
          <div className="flex items-center gap-4 self-start lg:self-center">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold uppercase tracking-wide shadow-sm ${config.style}`}>
              {config.icon}
              {status}
            </div>
            
            <div className="flex gap-2">
               <button className="h-10 w-10 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-colors shadow-sm">
                 <Download className="h-5 w-5" />
               </button>
               <button className="h-10 w-10 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors shadow-sm">
                 <MoreVertical className="h-5 w-5" />
               </button>
            </div>
          </div>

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
        <div className="absolute top-[-10%] left-[-5%] w-[800px] h-[800px] bg-purple-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-200/40 rounded-full blur-[120px]" />
      </div>

      <DashboardSidebar />

      <main className="flex-1 overflow-y-auto relative z-10">
        {/* Full Width Container */}
        <div className="w-full max-w-[1800px] mx-auto p-6 lg:p-10 pb-24">
          
          {/* Header */}
          <motion.div 
            variants={itemVariants} 
            initial="hidden"
            animate="show"
            className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6"
          >
            <div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">Exam History</h1>
              <p className="text-slate-500 font-medium text-lg">Detailed log of all your attempted and scheduled sessions.</p>
            </div>
            
            <div className="flex gap-3 w-full md:w-auto">
               <div className="relative group flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Search logs..." 
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm text-sm font-medium"
                  />
               </div>
               <button className="flex items-center gap-2 px-6 py-3 bg-white text-slate-600 font-bold text-sm rounded-xl shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors">
                 <Filter className="h-4 w-4" /> Filter
               </button>
            </div>
          </motion.div>

          {/* Timeline Container */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-2 pl-4"
          >
            {historyData.map((item, index) => (
              <HistoryItem key={index} {...item} />
            ))}
          </motion.div>

          <motion.div variants={itemVariants} className="mt-12 text-center">
            <button className="text-sm font-bold text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-6 py-3 rounded-xl transition-all">
              View Older Activity
            </button>
          </motion.div>

        </div>
      </main>
    </div>
  );
}