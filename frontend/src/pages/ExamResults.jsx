import React from "react";
import { motion } from "framer-motion";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import {
  Trophy,
  Target,
  TrendingUp,
  Download,
  Share2,
  FileText,
  Star,
  Award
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
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 80, damping: 15 } }
};

// --- Reusable Stat Card ---
const ResultStat = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white/60 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-sm flex items-center gap-4">
    <div className={`h-12 w-12 rounded-2xl ${color} flex items-center justify-center text-white shadow-md`}>
      <Icon className="h-6 w-6" />
    </div>
    <div>
      <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{label}</p>
      <h3 className="text-2xl font-extrabold text-slate-800">{value}</h3>
    </div>
  </div>
);

// --- Course Grade Card ---
const GradeCard = ({ subject, code, score, grade, date, credits }) => {
  const getGradeColor = (g) => {
    if (g.startsWith("A")) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (g.startsWith("B")) return "text-blue-600 bg-blue-50 border-blue-100";
    return "text-amber-600 bg-amber-50 border-amber-100";
  };

  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group bg-white/70 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-4">
        <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-lg border border-slate-200">
          {code.substring(0, 2)}
        </div>
        <div>
          <h4 className="font-bold text-slate-800 text-lg">{subject}</h4>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
            {code} • {credits} Credits • {date}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-xs font-bold text-slate-400 uppercase">Score</p>
          <p className="font-bold text-slate-800">{score}%</p>
        </div>
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-lg border ${getGradeColor(grade)}`}>
          {grade}
        </div>
        <button className="h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-colors shadow-sm">
          <Download className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
};

export default function ExamResults() {
  const results = [
    { subject: "Data Structures & Algo", code: "CS301", score: 92, grade: "A", date: "Dec 15, 2025", credits: 4 },
    { subject: "Linear Algebra", code: "MAT202", score: 88, grade: "B+", date: "Dec 12, 2025", credits: 3 },
    { subject: "Database Systems", code: "CS305", score: 95, grade: "A+", date: "Dec 10, 2025", credits: 4 },
    { subject: "Technical Writing", code: "ENG101", score: 78, grade: "B", date: "Nov 28, 2025", credits: 2 },
    { subject: "Operating Systems", code: "CS302", score: 85, grade: "A-", date: "Nov 25, 2025", credits: 4 },
  ];

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden font-sans">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-emerald-200/40 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-blue-200/40 rounded-full blur-[100px]" />
      </div>

      <DashboardSidebar />

      <main className="flex-1 overflow-y-auto relative z-10">
        <motion.div
          className="p-8 lg:p-12 max-w-6xl mx-auto pb-24"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Exam Results</h1>
              <p className="text-slate-500 font-medium">View your grades and academic performance.</p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-5 py-2.5 bg-white text-slate-700 font-bold text-sm rounded-xl shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors">
                <Share2 className="h-4 w-4" /> Share
              </button>
              <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white font-bold text-sm rounded-xl shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-colors">
                <FileText className="h-4 w-4" /> Transcript
              </button>
            </div>
          </motion.div>

          {/* Stats Row */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <ResultStat label="Current CGPA" value="3.82" icon={Trophy} color="bg-gradient-to-br from-amber-400 to-orange-500" />
            <ResultStat label="Total Credits" value="48" icon={Target} color="bg-gradient-to-br from-blue-500 to-indigo-600" />
            <ResultStat label="Class Rank" value="Top 5%" icon={TrendingUp} color="bg-gradient-to-br from-emerald-400 to-teal-500" />
          </motion.div>

          {/* Content Grid */}
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Left Col: Result List */}
            <div className="lg:col-span-2 space-y-4">
              <motion.h3 variants={itemVariants} className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                <Star className="h-5 w-5 text-amber-500 fill-amber-500" /> Latest Semester
              </motion.h3>
              {results.map((res, idx) => (
                <GradeCard key={idx} {...res} />
              ))}
            </div>

            {/* Right Col: Performance Summary */}
            <motion.div variants={itemVariants} className="space-y-6">
              <div className="bg-white/70 backdrop-blur-xl p-6 rounded-3xl border border-white/60 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Performance Trend</h3>
                
                {/* Simple CSS Chart Visualization */}
                <div className="flex items-end justify-between h-40 gap-2 mb-4">
                   {[65, 72, 85, 78, 92].map((h, i) => (
                     <div key={i} className="w-full bg-slate-100 rounded-t-lg relative group">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ duration: 1, delay: 0.5 + (i * 0.1) }}
                          className="absolute bottom-0 w-full bg-blue-500/80 rounded-t-lg group-hover:bg-blue-600 transition-colors"
                        />
                     </div>
                   ))}
                </div>
                <div className="flex justify-between text-xs text-slate-400 font-bold uppercase">
                  <span>Sem 1</span>
                  <span>Sem 2</span>
                  <span>Sem 3</span>
                  <span>Sem 4</span>
                  <span>Sem 5</span>
                </div>
              </div>

              {/* Achievements */}
              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-3xl shadow-xl text-white relative overflow-hidden">
                 <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                       <Award className="h-6 w-6 text-yellow-300" />
                       <h3 className="font-bold text-lg">Dean's List</h3>
                    </div>
                    <p className="text-indigo-100 text-sm mb-4 leading-relaxed">
                      Congratulations! You have maintained a GPA above 3.5 for 3 consecutive semesters.
                    </p>
                    <button className="text-xs font-bold bg-white/20 hover:bg-white/30 border border-white/30 px-4 py-2 rounded-lg transition-colors">
                      View Certificate
                    </button>
                 </div>
                 {/* Decor */}
                 <div className="absolute top-[-20%] right-[-20%] w-32 h-32 bg-white/10 rounded-full blur-2xl" />
              </div>
            </motion.div>

          </div>
        </motion.div>
      </main>
    </div>
  );
}