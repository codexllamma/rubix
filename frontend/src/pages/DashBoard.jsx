import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
  Calendar,
  Users,
  Lightbulb,
  ArrowRight,
  FileText,
  Search,
  Bell,
  MoreHorizontal,
  ChevronRight,
  Menu,       // New Icon
  HelpCircle, // New Icon
  Settings    // New Icon
} from "lucide-react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { useUser } from "@/context/UserContext"; 
import { Link } from "react-router-dom";
import examCover from "@/assets/exam-cover.jpg";
import { ShinyButton } from "@/components/ui/shiny-button";
import { motion, AnimatePresence } from "framer-motion";
import { AreaChart, Area, Tooltip, ResponsiveContainer } from 'recharts';
import { Button } from "@/components/ui/button";

// --- Mock Data ---
const chartData = [
  { name: 'Sem 1', score: 65 },
  { name: 'Sem 2', score: 72 },
  { name: 'Sem 3', score: 85 },
  { name: 'Sem 4', score: 78 },
  { name: 'Sem 5', score: 88 },
  { name: 'Sem 6', score: 92 },
];

const upcomingExams = [
  { code: "MAT301", name: "Linear Algebra", category: "Math", date: "Tomorrow, 9:00 AM", duration: "90 min", students: 24, startsIn: "18h", color: "bg-blue-500" },
  { code: "PHY202", name: "Quantum Mechanics", category: "Science", date: "Wed, 2:00 PM", duration: "120 min", students: 31, startsIn: "2d", color: "bg-purple-500" },
  { code: "ENG401", name: "Technical Writing", category: "English", date: "Thu, 10:30 AM", duration: "60 min", students: 18, startsIn: "3d", color: "bg-pink-500" },
  { code: "CS450", name: "Machine Learning", category: "Comp Sci", date: "Fri, 1:00 PM", duration: "150 min", students: 27, startsIn: "4d", color: "bg-orange-500" },
];

// --- Staggered Text Component ---
const StaggeredText = ({ text, className }) => {
  const characters = Array.from(text);
  const container = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { staggerChildren: 0.03, delayChildren: 0.04 * i },
    }),
  };
  const child = {
    visible: { opacity: 1, y: 0, transition: { type: "spring", damping: 12, stiffness: 200 } },
    hidden: { opacity: 0, y: 20, transition: { type: "spring", damping: 12, stiffness: 200 } },
  };

  return (
    <motion.h1 className={className} variants={container} initial="hidden" animate="visible" style={{ display: "flex", flexWrap: "wrap" }}>
      {characters.map((char, index) => (
        <motion.span variants={child} key={index}>
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.h1>
  );
};

// --- Components ---

// 1. Enhanced Search Bar
const SearchBar = () => (
  <div className="relative group w-full max-w-lg hidden md:block">
    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
      <Search className="h-4 w-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
    </div>
    <input
      type="text"
      className="block w-full pl-11 pr-4 py-2.5 border border-slate-200/60 rounded-2xl leading-5 bg-white/60 backdrop-blur-md text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm group-hover:shadow-md"
      placeholder="Search exams, courses, or results..."
    />
    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
        <span className="text-[10px] font-bold text-slate-300 bg-white border border-slate-200 px-1.5 py-0.5 rounded">⌘ K</span>
    </div>
  </div>
);

const NotificationBell = () => (
  <button className="relative p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm group">
    <Bell className="h-5 w-5 group-hover:animate-swing" />
    <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white animate-pulse" />
  </button>
);

const FilterTabs = ({ tabs, activeTab, setActiveTab }) => (
  <div className="flex space-x-1 bg-white/50 p-1 rounded-xl border border-slate-200 mb-4 w-fit">
    {tabs.map((tab) => (
      <button
        key={tab}
        onClick={() => setActiveTab(tab)}
        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === tab ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-white/50"}`}
      >
        {tab}
      </button>
    ))}
  </div>
);

// 2. New Header Component
const Header = ({ username }) => {
    // Basic date formatting
    const today = new Date();
    const dateStr = today.toLocaleDateString("en-US", { weekday: 'short', day: 'numeric', month: 'short' });
    
    return (
       <header className="sticky top-4 z-50 rounded-2xl px-6 py-4 mb-8 bg-white/30 backdrop-blur-xl border border-white/40 shadow-sm flex items-center justify-between gap-6 transition-all">
    
    {/* Left: Mobile Menu & Date Widget */}
    <div className="flex items-center gap-4">
        <button className="md:hidden p-2 text-slate-600 hover:bg-slate-100/50 rounded-xl transition-colors">
            <Menu className="h-6 w-6" />
        </button>
        <div className="hidden md:flex flex-col">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{dateStr}</span>
            {/* Updated Logo: Rubix is now Red */}
            <h1 className="text-2xl font-black text-black-600 leading-none tracking-tighter">
                Rubix<span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-rose-600">AI</span>
            </h1>
        </div>
    </div>

    {/* Center: Search */}
    <SearchBar />

    {/* Right: Actions */}
    <div className="flex items-center gap-3">
        {/* Help Button */}
        <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-white/50 hover:text-red-600 transition-colors">
            <HelpCircle className="h-4 w-4" />
            <span>Support</span>
        </button>

        <div className="h-6 w-px bg-slate-200/50 mx-1 hidden sm:block"></div>

        <NotificationBell />
        
        <Link to="/settings">
            <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-3 pl-1 pr-2 py-1 rounded-full bg-white/60 border border-slate-200/50 shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-red-500 to-rose-600 p-0.5">
                <img 
                src={`https://ui-avatars.com/api/?name=${username}&background=random`} 
                className="h-full w-full rounded-full border-2 border-white object-cover" 
                alt="Profile"
                />
            </div>
            <span className="text-xs font-bold text-slate-700 pr-1 hidden lg:block">My Account</span>
            </motion.div>
        </Link>
    </div>
</header>
    );
};

export default function Dashboard() {
  const { user } = useUser();
  const username = user?.name || "Student";
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filteredExams = activeTab === "All" 
    ? upcomingExams 
    : upcomingExams.filter(exam => exam.category === activeTab);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50 } }
  };

  const hoverEffect = {
    y: -5,
    scale: 1.01,
    boxShadow: "0 10px 30px -10px rgba(0,0,0,0.15)",
    transition: { type: "spring", stiffness: 300, damping: 20 }
  };

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden font-sans">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[800px] h-[800px] bg-blue-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-200/40 rounded-full blur-[120px]" />
      </div>

      <DashboardSidebar />

      <main className="flex-1 overflow-y-auto relative z-10">
        <div className="w-full max-w-[1800px] mx-auto px-6 lg:px-10 pb-10">
          
          {/* 3. Replaced old header with new Sticky Component */}
          <Header username={username} />

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {/* Welcome Section */}
            <motion.div variants={itemVariants} className="mb-10">
              <StaggeredText 
                text={`Welcome back, ${username} 👋`} 
                className="text-4xl font-extrabold text-slate-900 tracking-tight" 
              />
              <motion.p 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                transition={{ delay: 0.5 }}
                className="text-slate-500 font-medium mt-2 text-lg"
              >
                You have <span className="text-blue-600 font-bold">2 exams</span> scheduled for this week.
              </motion.p>
            </motion.div>

            {/* Stats & Chart Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
              
              {/* Stats Column */}
              <motion.div variants={itemVariants} className="lg:col-span-4 flex flex-col gap-6 h-full">
                
                {/* Completed Card */}
                <motion.div 
                  whileHover={hoverEffect} 
                  className="bg-white/70 backdrop-blur-xl p-6 rounded-[2rem] border border-white/50 shadow-sm flex flex-col justify-between flex-1 cursor-pointer group"
                >
                   <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm">
                            <CheckCircle2 className="h-7 w-7" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Completed</p>
                            <h3 className="text-3xl font-black text-slate-800">12<span className="text-lg text-slate-400 font-medium">/15</span></h3>
                        </div>
                      </div>
                      <div className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-100">
                        Avg: 88%
                      </div>
                   </div>
                   <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }} 
                        animate={{ width: "80%" }} 
                        transition={{ delay: 0.5, duration: 1 }}
                        className="bg-emerald-500 h-full rounded-full" 
                      />
                   </div>
                   <p className="text-xs text-slate-400 mt-2 font-medium">80% of semester completed</p>
                </motion.div>

                {/* Pending Card */}
                <motion.div 
                  whileHover={hoverEffect} 
                  className="bg-white/70 backdrop-blur-xl p-6 rounded-[2rem] border border-white/50 shadow-sm flex flex-col justify-between flex-1 cursor-pointer group"
                >
                   <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shadow-sm">
                            <AlertTriangle className="h-7 w-7" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Pending</p>
                            <h3 className="text-3xl font-black text-slate-800">02</h3>
                        </div>
                      </div>
                      <div className="h-8 w-8 rounded-full bg-white border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-amber-500 transition-colors">
                        <ChevronRight className="h-5 w-5" />
                      </div>
                   </div>
                   <div className="bg-amber-50 rounded-xl p-3 border border-amber-100/50 mt-2">
                      <div className="flex justify-between items-center">
                         <div>
                            <p className="text-[10px] font-bold text-amber-700 uppercase">Next Up</p>
                            <p className="text-sm font-bold text-slate-700">Physics 202</p>
                         </div>
                         <span className="text-xs font-bold bg-white text-amber-600 px-2 py-1 rounded-md shadow-sm">
                            Tomorrow
                         </span>
                      </div>
                   </div>
                </motion.div>
              </motion.div>

              {/* Chart Column */}
              <motion.div 
                variants={itemVariants} 
                whileHover={{ boxShadow: "0 20px 40px -10px rgba(0,0,0,0.1)" }} 
                className="lg:col-span-8 bg-white/70 backdrop-blur-xl p-8 rounded-[2rem] border border-white/50 shadow-sm relative overflow-hidden group flex flex-col justify-between"
              >
                 <div className="flex justify-between items-start mb-6 relative z-10">
                    <div>
                       <h3 className="text-xl font-bold text-slate-800">Academic Performance</h3>
                       <p className="text-sm text-slate-500">Average score trend over semesters</p>
                    </div>
                    <div className="flex gap-2">
                       <span className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 text-sm font-bold flex items-center gap-1.5">
                          <TrendingUp className="h-4 w-4" /> +4.2%
                       </span>
                    </div>
                 </div>
                 
                 <div className="h-[220px] w-full relative z-10">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={chartData}>
                          <defs>
                             <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                             </linearGradient>
                          </defs>
                          <Tooltip 
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', padding: '12px' }}
                            cursor={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '4 4' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="score" 
                            stroke="#3B82F6" 
                            strokeWidth={4}
                            fillOpacity={1} 
                            fill="url(#colorScore)" 
                            animationDuration={2000} 
                          />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </motion.div>
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-8 lg:grid-cols-12">

              {/* Left Column (Exams) */}
              <div className="lg:col-span-8 space-y-8">
                
                {/* Hero Exam Card */}
                <motion.div 
                  variants={itemVariants}
                  whileHover={hoverEffect} 
                  className="relative h-80 rounded-[2.5rem] overflow-hidden shadow-xl group cursor-pointer"
                >
                  <img src={examCover} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
                  
                  <div className="absolute bottom-0 left-0 right-0 p-10">
                      <div className="flex justify-between items-end">
                         <div>
                            <span className="inline-block px-4 py-1.5 rounded-full bg-blue-500 text-white text-xs font-bold tracking-widest uppercase mb-4 shadow-lg">
                               Next Session
                            </span>
                            <h2 className="text-4xl font-white text-white font-bold mb-3">Advanced Algorithms</h2>
                            <div className="flex items-center gap-6 text-slate-300 text-base">
                               <span className="flex items-center gap-2.5"><Calendar className="h-5 w-5" /> Today</span>
                               <span className="flex items-center gap-2.5"><Clock className="h-5 w-5" /> 2:00 PM</span>
                            </div>
                         </div>
                         <Link to="/testingRules">
                            <Button className="
                               rounded-xl px-10 py-6 text-lg font-bold text-white 
                               bg-violet-600/20 backdrop-blur-xl 
                               border border-violet-400/30
                               shadow-[inset_0_0_20px_rgba(255,255,255,0.1),inset_0_1px_1px_rgba(255,255,255,0.6),0_10px_25px_rgba(0,0,0,0.3)]
                               hover:bg-violet-600/30 hover:border-violet-400/50 hover:-translate-y-0.5 
                               transition-all duration-300
                            ">
                               Start Now <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                         </Link>
                      </div>
                   </div>
                </motion.div>

                {/* Upcoming List */}
                <motion.div variants={itemVariants}>
                  <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-slate-800">Upcoming Exams</h2>
                      <FilterTabs 
                         tabs={["All", "Math", "Science", "Comp Sci"]} 
                         activeTab={activeTab} 
                         setActiveTab={setActiveTab} 
                      />
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <AnimatePresence mode="popLayout">
                       {isLoading ? (
                          [1,2].map(i => (
                             <motion.div 
                               key={i} 
                               initial={{ opacity: 0 }} 
                               animate={{ opacity: 1 }} 
                               exit={{ opacity: 0 }}
                               className="h-40 rounded-3xl bg-slate-200 animate-pulse" 
                             />
                          ))
                       ) : (
                         filteredExams.map((exam) => (
                           <motion.div
                             layout
                             key={exam.code}
                             initial={{ opacity: 0, scale: 0.9 }}
                             animate={{ opacity: 1, scale: 1 }}
                             exit={{ opacity: 0, scale: 0.9 }}
                             whileHover={{ y: -5, boxShadow: "0 10px 20px -5px rgba(0, 0, 0, 0.1)" }}
                             className="bg-white/60 backdrop-blur-sm rounded-[2rem] p-6 border border-white/60 shadow-sm transition-all group cursor-pointer"
                           >
                             <div className="flex justify-between items-start mb-4">
                               <div className={`h-12 w-12 rounded-2xl ${exam.color} bg-opacity-10 flex items-center justify-center text-xl shadow-sm`}>
                                 🚀
                               </div>
                               <button className="text-slate-300 hover:text-slate-500 transition-colors">
                                  <MoreHorizontal className="h-6 w-6" />
                               </button>
                             </div>
                             <h4 className="font-bold text-slate-800 text-xl leading-tight mb-1 group-hover:text-blue-600 transition-colors">
                                 {exam.name}
                             </h4>
                             <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-5">
                                 {exam.code} • {exam.category}
                             </p>
                             <div className="pt-5 border-t border-slate-100 flex justify-between items-center">
                                <span className="text-sm font-semibold text-slate-500">{exam.date}</span>
                                <span className="text-xs font-bold text-white bg-blue-500 px-3 py-1.5 rounded-lg shadow-sm shadow-blue-500/30">
                                   Starts in {exam.startsIn}
                                </span>
                             </div>
                           </motion.div>
                         ))
                       )}
                     </AnimatePresence>
                   </div>
                </motion.div>
              </div>

              {/* Sidebar Widgets (Right Col) */}
              <motion.div variants={itemVariants} className="lg:col-span-4 space-y-8">
                
                {/* Activity Feed */}
                <motion.div 
                  whileHover={hoverEffect} 
                  className="bg-white/70 backdrop-blur-xl rounded-[2rem] p-8 border border-white/50 shadow-sm cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-8">
                     <h3 className="text-lg font-bold text-slate-400 uppercase tracking-wider">Activity</h3>
                     <button className="text-sm font-bold text-blue-600 hover:underline">View All</button>
                  </div>
                  <div className="space-y-6">
                      <div className="flex gap-5">
                         <div className="mt-1 h-3 w-3 rounded-full bg-emerald-500 shrink-0 shadow-sm" />
                         <div>
                            <p className="text-base font-bold text-slate-700">Calculus Result Released</p>
                            <p className="text-sm text-slate-500">2 hours ago</p>
                         </div>
                      </div>
                      <div className="flex gap-5">
                         <div className="mt-1 h-3 w-3 rounded-full bg-blue-500 shrink-0 shadow-sm" />
                         <div>
                            <p className="text-base font-bold text-slate-700">System Check Complete</p>
                            <p className="text-sm text-slate-500">Yesterday</p>
                         </div>
                      </div>
                   </div>
                </motion.div>

                {/* Pro Tip Card */}
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 to-purple-700 p-8 text-white shadow-xl shadow-indigo-500/20 cursor-pointer"
                >
                  <div className="relative z-10">
                    <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center mb-6 backdrop-blur-sm">
                      <Lightbulb className="h-6 w-6 text-yellow-300" />
                    </div>
                    <h3 className="font-bold text-xl mb-3">Pro Tip</h3>
                    <p className="text-indigo-100 text-sm leading-relaxed mb-6">
                      Close background apps (Spotify, Discord) to improve browser performance during the exam.
                    </p>
                    <button className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-sm font-bold transition-colors">
                        Run Diagnostics
                    </button>
                  </div>
                  <div className="absolute top-[-20%] right-[-20%] h-40 w-40 rounded-full bg-white/10 blur-2xl" />
                </motion.div>
              </motion.div>

            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}