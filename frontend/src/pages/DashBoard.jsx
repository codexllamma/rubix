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
} from "lucide-react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Link, useLocation } from "react-router-dom";
import examCover from "@/assets/exam-cover.jpg";
import { ShinyButton } from "@/components/ui/shiny-button";
import { motion } from "framer-motion";

// --- Sample Avatar Images ---
const avatarUrls = [
  "https://i.pravatar.cc/150?img=32",
  "https://i.pravatar.cc/150?img=41",
  "https://i.pravatar.cc/150?img=53",
  "https://i.pravatar.cc/150?img=12",
];

// --- Relaxed Staggered Text Component ---
const StaggeredText = ({ text, className }) => {
  const characters = Array.from(text);

  const container = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { 
        staggerChildren: 0.08,
        delayChildren: 0.2 * i 
      },
    }),
  };

  const child = {
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        damping: 20,
        stiffness: 80,
      },
    },
    hidden: {
      opacity: 0,
      y: 15, 
      transition: {
        type: "spring",
        damping: 20,
        stiffness: 80,
      },
    },
  };

  return (
    <motion.h1
      className={className}
      variants={container}
      initial="hidden"
      animate="visible"
      style={{ display: "flex", flexWrap: "wrap" }} 
    >
      {characters.map((char, index) => (
        <motion.span variants={child} key={index}>
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.h1>
  );
};

// --- Enhanced Stat Card ---
function StatCard({ icon: Icon, label, value, variant = "default" }) {
  const styles = {
    default: "text-blue-600 bg-blue-50 border-blue-100",
    success: "text-emerald-600 bg-emerald-50 border-emerald-100",
    warning: "text-amber-600 bg-amber-50 border-amber-100",
  };

  return (
    <motion.div
      // FIX: Added delay: 0 and reduced stiffness for smoother lift
      whileHover={{ 
        y: -5, 
        transition: { delay: 0, type: "spring", stiffness: 120, damping: 20 } 
      }}
      className="flex items-center gap-5 rounded-2xl bg-white/60 backdrop-blur-md p-6 border border-white/40 shadow-sm hover:shadow-md transition-all"
    >
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${styles[variant]}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">{label}</p>
        <p className="text-3xl font-bold text-slate-800 tracking-tight">{value}</p>
      </div>
    </motion.div>
  );
}

// --- Enhanced Activity Item ---
function ActivityItem({ title, subtitle, icon: Icon, iconBg }) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white/50 transition-colors border border-transparent hover:border-white/40">
      <div className={`mt-1 flex h-9 w-9 items-center justify-center rounded-full shadow-sm ${iconBg} text-white`}>
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-800">{title}</p>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const location = useLocation();
  const username = location.state?.username || "Student";

  // --- Smoother Global Entrance Variants ---
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { 
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring",
        stiffness: 60,
        damping: 15
      }
    }
  };

  const upcomingExams = [
    { code: "MAT301", name: "Linear Algebra", category: "MATHEMATICS", date: "Tomorrow, 9:00 AM", duration: "90 min", students: 24, startsIn: "18h", color: "bg-blue-500" },
    { code: "PHY202", name: "Quantum Mechanics", category: "PHYSICS", date: "Wed, 2:00 PM", duration: "120 min", students: 31, startsIn: "2d", color: "bg-purple-500" },
    { code: "ENG401", name: "Technical Writing", category: "ENGLISH", date: "Thu, 10:30 AM", duration: "60 min", students: 18, startsIn: "3d", color: "bg-pink-500" },
    { code: "CS450", name: "Machine Learning", category: "COMP SCI", date: "Fri, 1:00 PM", duration: "150 min", students: 27, startsIn: "4d", color: "bg-orange-500" },
  ];

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden font-sans">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-blue-200/40 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-200/40 rounded-full blur-[100px]" />
      </div>

      <DashboardSidebar username={username} />

      <main className="flex-1 overflow-y-auto relative z-10">
        <motion.div
          className="p-8 lg:p-12 max-w-7xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="mb-10 flex items-end justify-between">
            <div>
              <StaggeredText 
                text={`Hello, ${username} 👋`} 
                className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2" 
              />
              <p className="text-slate-500 font-medium">Here's what's happening in your exams today.</p>
            </div>
            <div className="text-sm font-semibold text-slate-400 bg-white/50 px-4 py-2 rounded-full backdrop-blur-sm border border-white/40">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
          </motion.div>

          {/* Stats Row */}
          <motion.div variants={itemVariants} className="mb-10 grid gap-6 sm:grid-cols-3">
            <StatCard icon={CheckCircle2} label="Completed" value="12" variant="success" />
            <StatCard icon={TrendingUp} label="Average Score" value="88.4%" variant="default" />
            <StatCard icon={AlertTriangle} label="Pending" value="01" variant="warning" />
          </motion.div>

          {/* Main Grid */}
          <div className="grid gap-8 lg:grid-cols-3">

            {/* Left Column (Exams) */}
            <div className="lg:col-span-2 space-y-8">

              {/* Featured Exam */}
              <motion.div variants={itemVariants}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800">
                    <Calendar className="h-5 w-5 text-blue-500" />
                    Next Up
                  </h2>
                </div>

                <motion.div 
                  // FIX: Added delay: 0 to separate hover from entrance staggering
                  whileHover={{ 
                    scale: 1.01, 
                    transition: { delay: 0, type: "spring", stiffness: 120, damping: 20 } 
                  }}
                  className="group relative overflow-hidden rounded-3xl bg-white shadow-lg border border-white/20 transition-all hover:shadow-xl"
                >
                  {/* Image & Gradient */}
                  <div className="relative h-48 w-full">
                    <img src={examCover} className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" alt="Exam" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />

                    {/* Badges */}
                    <div className="absolute top-4 left-4">
                      <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-xs font-bold text-white tracking-wide">
                        COMPUTER SCIENCE
                      </span>
                    </div>
                    <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/90 backdrop-blur-sm text-xs font-bold text-white shadow-lg">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                      </span>
                      Starting in 45m
                    </div>

                    {/* Title Content */}
                    <div className="absolute bottom-5 left-5 right-5">
                      <h3 className="text-2xl font-bold text-white mb-2">Advanced Algorithms</h3>
                      <div className="flex items-center gap-4 text-sm text-slate-300 font-medium">
                        <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> CS401</span>
                        <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> 120 Mins</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Bar */}
                  <div className="p-5 bg-white flex items-center justify-between">
                    <div className="flex items-center -space-x-3">
                      {avatarUrls.map((url, index) => (
                        <img
                          key={index}
                          src={url}
                          alt={`Student ${index + 1}`}
                          className="h-8 w-8 rounded-full border-2 border-white object-cover shadow-sm transition-transform hover:scale-110 hover:z-10"
                        />
                      ))}
                      <div className="h-8 w-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shadow-sm relative z-0">
                        +14
                      </div>
                    </div>
                    <Link to="/testingRules">
                      <ShinyButton className="rounded-xl px-6 py-2.5 text-sm shadow-blue-500/20">
                        Enter Exam Lobby
                      </ShinyButton>
                    </Link>
                  </div>
                </motion.div>
              </motion.div>

              {/* Upcoming List */}
              <motion.div variants={itemVariants}>
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800 mb-4">
                  <Clock className="h-5 w-5 text-blue-500" />
                  Upcoming
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {upcomingExams.map((exam) => (
                    <motion.div
                      key={exam.code}
                      // FIX: Added delay: 0 here as well
                      whileHover={{ 
                        y: -3, 
                        transition: { delay: 0, type: "spring", stiffness: 120, damping: 20 } 
                      }}
                      className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-white/60 shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className={`h-10 w-10 rounded-xl ${exam.color} bg-opacity-10 flex items-center justify-center text-lg`}>
                          🚀
                        </div>
                        <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-md">
                          {exam.startsIn}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-800 text-lg leading-tight mb-1">{exam.name}</h4>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">{exam.code} • {exam.category}</p>

                      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <span className="text-xs font-semibold text-slate-500">{exam.date}</span>
                        <Link to="/testingRules" className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1">
                          Details <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Right Column (Sidebar Widgets) */}
            <motion.div variants={itemVariants} className="space-y-6">

              {/* Activity Card */}
              <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Recent Activity</h3>
                <div className="space-y-2 relative">
                  {/* Vertical Line */}
                  <div className="absolute left-[17px] top-2 bottom-4 w-0.5 bg-slate-200" />

                  <ActivityItem icon={CheckCircle2} iconBg="bg-emerald-500" title="Math Final Graded" subtitle="Score: 98/100" />
                  <ActivityItem icon={Users} iconBg="bg-blue-500" title="Study Group" subtitle="Joined 'CS401 Prep'" />
                  <ActivityItem icon={FileText} iconBg="bg-amber-500" title="Syllabus Update" subtitle="Physics 202" />
                </div>
              </div>

              {/* Tip Card */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-purple-700 p-6 text-white shadow-xl shadow-indigo-500/20">
                <div className="relative z-10">
                  <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center mb-4 backdrop-blur-sm">
                    <Lightbulb className="h-5 w-5 text-yellow-300" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">Pro Tip</h3>
                  <p className="text-indigo-100 text-sm leading-relaxed mb-4">
                    Ensure your camera permissions are enabled 15 minutes before the exam starts to avoid delays.
                  </p>
                  <button className="text-xs font-bold bg-white text-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors">
                    Check System
                  </button>
                </div>
                <div className="absolute top-[-20%] right-[-20%] h-32 w-32 rounded-full bg-white/10 blur-2xl" />
                <div className="absolute bottom-[-10%] left-[-10%] h-24 w-24 rounded-full bg-purple-500/30 blur-xl" />
              </div>

            </motion.div>

          </div>
        </motion.div>
      </main>
    </div>
  );
}