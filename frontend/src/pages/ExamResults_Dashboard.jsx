import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import {
  Trophy,
  Target,
  TrendingUp,
  Download,
  Share2,
  FileText,
  Filter,
  Star,
  Award
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell 
} from 'recharts';

// --- Mock Data ---
const gpaData = [
  { semester: 'Sem 1', gpa: 3.2 },
  { semester: 'Sem 2', gpa: 3.4 },
  { semester: 'Sem 3', gpa: 3.8 },
  { semester: 'Sem 4', gpa: 3.6 },
  { semester: 'Sem 5', gpa: 3.9 },
];

const allResults = [
  { id: 1, subject: "Data Structures", code: "CS301", score: 92, grade: "A", credits: 4, semester: "Sem 5" },
  { id: 2, subject: "Database Systems", code: "CS305", score: 95, grade: "A+", credits: 4, semester: "Sem 5" },
  { id: 3, subject: "Linear Algebra", code: "MAT202", score: 88, grade: "B+", credits: 3, semester: "Sem 5" },
  { id: 4, subject: "Operating Systems", code: "CS302", score: 85, grade: "A-", credits: 4, semester: "Sem 4" },
  { id: 5, subject: "Tech Writing", code: "ENG101", score: 78, grade: "B", credits: 2, semester: "Sem 4" },
  { id: 6, subject: "Calculus I", code: "MAT101", score: 72, grade: "B-", credits: 3, semester: "Sem 3" },
];

// --- Components ---

const StatCard = ({ label, value, icon: Icon, trend }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white/70 backdrop-blur-xl p-6 rounded-3xl border border-white/60 shadow-sm flex items-center justify-between h-full"
  >
    <div>
      <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">{label}</p>
      <h3 className="text-3xl font-extrabold text-slate-800">{value}</h3>
    </div>
    <div className="flex flex-col items-end gap-2">
      <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
        <Icon className="h-6 w-6" />
      </div>
      {trend && (
        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
          {trend}
        </span>
      )}
    </div>
  </motion.div>
);

const GradeRow = ({ subject, code, score, grade, credits }) => {
  const getGradeStyle = (g) => {
    if (g.startsWith("A")) return "bg-emerald-100 text-emerald-700 border-emerald-200";
    if (g.startsWith("B")) return "bg-blue-100 text-blue-700 border-blue-200";
    return "bg-amber-100 text-amber-700 border-amber-200";
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: 1.01 }}
      className="bg-white/60 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-sm flex items-center justify-between group hover:shadow-md transition-all"
    >
      <div className="flex items-center gap-5">
        <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm border border-slate-200 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
          {code.substring(0, 2)}
        </div>
        <div>
          <h4 className="font-bold text-slate-800 text-lg">{subject}</h4>
          <div className="flex items-center gap-3 text-xs font-medium text-slate-400 mt-1">
            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-500 border border-slate-200">{code}</span>
            <span>•</span>
            <span>{credits} Credits</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="text-right hidden sm:block">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Score</p>
          <p className="font-bold text-slate-800 text-xl">{score}%</p>
        </div>
        <div className={`h-12 w-12 flex items-center justify-center rounded-2xl font-bold text-xl border ${getGradeStyle(grade)}`}>
          {grade}
        </div>
        <button className="text-slate-300 hover:text-blue-600 transition-colors p-2 hover:bg-slate-100 rounded-full">
          <Download className="h-5 w-5" />
        </button>
      </div>
    </motion.div>
  );
};

export default function ExamResults() {
  const [selectedSemester, setSelectedSemester] = useState("Sem 5");
  const filteredResults = allResults.filter(r => r.semester === selectedSemester);

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden font-sans">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[800px] h-[800px] bg-emerald-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-blue-200/40 rounded-full blur-[120px]" />
      </div>

      <DashboardSidebar />

      <main className="flex-1 overflow-y-auto relative z-10">
        <div className="w-full max-w-[1800px] mx-auto p-6 lg:p-10 pb-24">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">Exam Results</h1>
              <p className="text-slate-500 font-medium text-lg">Track your academic progress and GPA analysis.</p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-6 py-3 bg-white text-slate-600 font-bold text-sm rounded-xl shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors">
                <Share2 className="h-4 w-4" /> Share
              </button>
              <button className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold text-sm rounded-xl shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-colors">
                <FileText className="h-4 w-4" /> Transcript
              </button>
            </div>
          </div>

          {/* Stats Row - Evenly Distributed */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10 h-32">
            <StatCard label="Current CGPA" value="3.82" icon={Trophy} trend="+0.2" />
            <StatCard label="Total Credits" value="48" icon={Target} />
            <StatCard label="Class Rank" value="Top 5%" icon={TrendingUp} />
          </div>

          {/* Main Layout Grid */}
          <div className="grid lg:grid-cols-12 gap-8">
            
            {/* Left Col: Interactive List (Spans 8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Filter Bar */}
              <div className="flex items-center justify-between">
                <div className="flex bg-white/50 p-1.5 rounded-2xl border border-slate-200">
                  {["Sem 5", "Sem 4", "Sem 3"].map((sem) => (
                    <button
                      key={sem}
                      onClick={() => setSelectedSemester(sem)}
                      className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                        selectedSemester === sem
                          ? "bg-white text-blue-600 shadow-sm"
                          : "text-slate-500 hover:text-slate-700 hover:bg-white/50"
                      }`}
                    >
                      {sem}
                    </button>
                  ))}
                </div>
                <button className="text-sm font-bold text-blue-600 flex items-center gap-1.5 hover:underline bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
                  <Filter className="h-4 w-4" /> Advanced Filter
                </button>
              </div>

              {/* Results List */}
              <div className="space-y-4 min-h-[400px]">
                <AnimatePresence mode="wait">
                  {filteredResults.length > 0 ? (
                    filteredResults.map((res) => (
                      <GradeRow key={res.id} {...res} />
                    ))
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center h-60 text-slate-400"
                    >
                      <FileText className="h-10 w-10 mb-3 opacity-50" />
                      <p className="text-base font-medium">No results found for this semester.</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right Col: Performance Chart (Spans 4 cols) */}
            <div className="lg:col-span-4 space-y-8">
              
              {/* Performance Chart Card */}
              <div className="bg-white/70 backdrop-blur-xl p-8 rounded-[2rem] border border-white/60 shadow-sm h-[400px] flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">GPA Trend</h3>
                    <p className="text-xs text-slate-500 font-bold uppercase mt-1">Last 5 Semesters</p>
                  </div>
                  <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> Rising
                  </div>
                </div>
                
                {/* RECHARTS BAR CHART 

[Image of bar chart visualization]
 */}
                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={gpaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis 
                        dataKey="semester" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#64748b', fontSize: 11, fontWeight: 'bold'}} 
                        dy={10}
                      />
                      <YAxis 
                        domain={[0, 4]} 
                        axisLine={false}
                        tickLine={false}
                        tick={{fill: '#94a3b8', fontSize: 11}}
                      />
                      <Tooltip 
                        cursor={{fill: '#f1f5f9', radius: 8}}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}
                        itemStyle={{ color: '#1e293b', fontWeight: 'bold' }}
                      />
                      <Bar 
                        dataKey="gpa" 
                        fill="#3b82f6" 
                        radius={[6, 6, 0, 0]} 
                        barSize={40}
                        animationDuration={1500}
                      >
                        {gpaData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 4 ? "#3b82f6" : "#cbd5e1"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Achievement Card */}
              <div className="bg-indigo-600 p-8 rounded-[2rem] shadow-xl shadow-indigo-500/20 text-white relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-pointer">
                 <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                       <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                         <Award className="h-6 w-6 text-yellow-300" />
                       </div>
                       <h3 className="font-bold text-xl">Dean's List</h3>
                    </div>
                    <p className="text-indigo-100 text-sm mb-6 leading-relaxed font-medium">
                      Congratulations! You have maintained a GPA above 3.5 for 3 consecutive semesters.
                    </p>
                    <button className="w-full py-3 bg-white text-indigo-600 text-sm font-bold rounded-xl hover:bg-indigo-50 transition-colors shadow-sm">
                      View Certificate
                    </button>
                 </div>
                 <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors" />
                 <div className="absolute top-10 right-10 w-20 h-20 bg-purple-500/30 rounded-full blur-2xl" />
              </div>

            </div>

          </div>
        </div>
      </main>
    </div>
  );
}