import React, { useState, useEffect } from "react";
import { 
  Trophy, 
  Clock, 
  Target, 
  Download, 
  Share2, 
  ChevronRight,
  CheckCircle2,
  LayoutDashboard,
  Home
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

// --- Components ---

// 1. The Main Score Gauge
const ScoreGauge = ({ score }) => {
  const data = [
    { name: "Score", value: score, color: "#3b82f6" }, 
    { name: "Remaining", value: 100 - score, color: "#e2e8f0" }, 
  ];

  return (
    <div className="relative h-64 w-full flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={80}
            outerRadius={100}
            startAngle={180}
            endAngle={0}
            paddingAngle={0}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-10">
        <span className="text-6xl font-black text-slate-800 tracking-tight">{score}%</span>
        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-2">Final Score</span>
      </div>
    </div>
  );
};

// 2. Stat Card
const StatCard = ({ icon: Icon, label, value, subtext, color }) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-5 transition-all hover:shadow-md hover:-translate-y-1 h-full">
    <div className={`p-4 rounded-2xl ${color} bg-opacity-10`}>
      <Icon className={`w-8 h-8 ${color.replace('bg-', 'text-')}`} />
    </div>
    <div>
      <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">{label}</p>
      <h3 className="text-3xl font-extrabold text-slate-800">{value}</h3>
      {subtext && <p className="text-sm text-emerald-600 font-bold mt-1">{subtext}</p>}
    </div>
  </div>
);

export default function ExamResults() {
  const navigate = useNavigate();
  const [showContent, setShowContent] = useState(false);

  // Mock Data for 30 Questions
  const totalQuestions = 30;
  const questionData = [{ name: 'Q', correct: 25, wrong: 3, skipped: 2 }];
  const score = 83.3; // Calculated score

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1, delayChildren: 0.2 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring", stiffness: 50, damping: 20 } 
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-800 pb-20 overflow-x-hidden">
      
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[800px] h-[800px] bg-blue-100/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-indigo-100/40 rounded-full blur-[120px]" />
      </div>

      {/* Main Container - Full Width utilization */}
      <main className="relative z-10 w-full max-w-[1800px] mx-auto px-6 lg:px-12 pt-8">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6 bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/50 shadow-sm"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" /> Exam Completed
              </span>
              <span className="text-slate-400 text-sm font-semibold tracking-wide">ID: STU-2024-001</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">Advanced Algorithms Final</h1>
          </div>

          <div className="flex flex-wrap gap-3">
            <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all hover:shadow-md">
              <Share2 className="w-4 h-4" /> Share
            </button>
            <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all hover:shadow-md">
              <Download className="w-4 h-4" /> Report
            </button>
            
            {/* EXIT BUTTON */}
            <button 
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-blue-600 transition-all shadow-lg shadow-slate-900/20 hover:scale-105"
            >
              <LayoutDashboard className="w-4 h-4" /> Exit to Dashboard
            </button>
          </div>
        </motion.div>

        {showContent && (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left Column: The Score Card (Spans 4 columns) */}
            <motion.div variants={itemVariants} className="lg:col-span-4 flex flex-col gap-8">
              <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/50 text-center flex-1 flex flex-col justify-between relative overflow-hidden">
                
                <div className="relative z-10 flex flex-col h-full justify-center">
                  <h2 className="text-xl font-bold text-slate-600 mb-2">Performance Summary</h2>
                  <ScoreGauge score={score} />
                  
                  <div className="mt-8 space-y-3">
                    <div className="inline-block px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 font-bold text-sm mb-2">
                        Grade: A
                    </div>
                    <h3 className="text-3xl font-black text-slate-800">Excellent Work! 🎉</h3>
                    <p className="text-slate-500 font-medium leading-relaxed px-4">
                      You correctly answered <span className="text-slate-900 font-bold">25 out of 30</span> questions. You are in the top 15% of your class.
                    </p>
                  </div>
                </div>

                <div className="mt-10 pt-8 border-t border-slate-100">
                  <button className="w-full flex items-center justify-center gap-2 text-blue-600 font-bold hover:gap-3 transition-all p-2 rounded-xl hover:bg-blue-50">
                    View Answer Key <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Decorative blob */}
                <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-blue-50/80 to-transparent pointer-events-none" />
              </div>
            </motion.div>

            {/* Right Column: Detailed Stats (Spans 8 columns) */}
            <div className="lg:col-span-8 flex flex-col gap-8">
              
              {/* KPI Row - Evenly distributed */}
              <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6 h-40">
                <StatCard 
                  icon={Trophy} 
                  label="Class Rank" 
                  value="Top 15%" 
                  subtext="98th Percentile"
                  color="bg-amber-500 text-amber-600" 
                />
                <StatCard 
                  icon={Clock} 
                  label="Time Used" 
                  value="75m" 
                  subtext="Limit: 120m"
                  color="bg-blue-500 text-blue-600" 
                />
                <StatCard 
                  icon={Target} 
                  label="Accuracy" 
                  value="83.3%" 
                  subtext="Consistent"
                  color="bg-purple-400 text-purple-500" 
                />
              </motion.div>

              {/* Charts Section - Full width utilization */}
              <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
                
                {/* Question Breakdown Chart */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">Question Breakdown</h3>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mt-1">Total Questions: {totalQuestions}</p>
                    </div>
                  </div>
                  
                  <div className="h-48 my-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart layout="vertical" data={questionData} barSize={40}>
                        <XAxis type="number" hide domain={[0, 30]} />
                        <YAxis type="category" dataKey="name" hide />
                        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border:'none', boxShadow:'0 10px 30px rgba(0,0,0,0.1)'}} />
                        <Bar dataKey="correct" stackId="a" fill="#10b981" radius={[8, 0, 0, 8]} />
                        <Bar dataKey="wrong" stackId="a" fill="#f43f5e" />
                        <Bar dataKey="skipped" stackId="a" fill="#94a3b8" radius={[0, 8, 8, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                        <span className="block text-2xl font-bold text-emerald-600">25</span>
                        <span className="text-xs font-bold text-emerald-800 uppercase">Correct</span>
                    </div>
                    <div className="p-3 bg-rose-50 rounded-2xl border border-rose-100">
                        <span className="block text-2xl font-bold text-rose-600">3</span>
                        <span className="text-xs font-bold text-rose-800 uppercase">Wrong</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                        <span className="block text-2xl font-bold text-slate-600">2</span>
                        <span className="text-xs font-bold text-slate-500 uppercase">Skipped</span>
                    </div>
                  </div>
                </div>

                {/* Topic Strength Analysis */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col">
                  <h3 className="text-lg font-bold text-slate-800 mb-6">Topic Strength</h3>
                  <div className="space-y-6 flex-1 justify-center flex flex-col">
                    {[
                      { label: "Dynamic Programming", val: 92, col: "bg-blue-500", text: "text-blue-600" },
                      { label: "Graph Theory", val: 65, col: "bg-amber-500", text: "text-amber-600" },
                      { label: "Sorting Algorithms", val: 100, col: "bg-emerald-500", text: "text-emerald-600" }
                    ].map((topic, i) => (
                      <div key={i}>
                        <div className="flex justify-between items-end mb-2">
                          <span className="text-sm font-bold text-slate-700">{topic.label}</span>
                          <span className={`text-sm font-bold ${topic.text}`}>{topic.val}%</span>
                        </div>
                        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${topic.val}%` }}
                            transition={{ duration: 1, delay: 0.5 + (i * 0.1) }}
                            className={`h-full rounded-full ${topic.col}`} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-50 text-center">
                      <p className="text-xs text-slate-400 font-medium">AI Recommendation: Review <span className="text-amber-600 font-bold">Graph Theory</span> concepts.</p>
                  </div>
                </div>

              </motion.div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};