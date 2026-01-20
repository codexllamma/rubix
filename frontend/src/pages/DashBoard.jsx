import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
  Calendar,
  Users,
  Lightbulb,
} from "lucide-react";
import { Link } from "react-router-dom";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import examCover from "@/assets/exam-cover.jpg";
import { ShinyButton } from "@/components/ui/shiny-button";
import { TypingAnimation } from "@/components/ui/typing-animation";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";


function StatCard({ icon: Icon, label, value, variant = "default" }) {
  const variants = {
    default: "bg-blue-500/20 text-blue-600",
    success: "bg-emerald-500/20 text-emerald-600",
    warning: "bg-amber-500/20 text-amber-600",
  };

  return (
    <div
      className="
        relative
        rounded-2xl
        border border-black/10
        bg-white/60
        backdrop-blur-xl
        p-5
        shadow-xl
        shadow-black/10
      "
    >
      <div className="flex items-center gap-4">
        <div
          className={`
            flex h-11 w-11 items-center justify-center
            rounded-xl
            ${variants[variant]}
          `}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div>
          <p className="text-xs uppercase tracking-wide text-black/60">
            {label}
          </p>
          <p className="text-2xl font-semibold text-black">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}


function ActivityItem({ title, subtitle, icon: Icon, color }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}>
        <Icon className="h-4 w-4 text-white" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}
function ExamCard({ exam, index, isFeatured = false }) {
  const delay = `delay-${(index + 3) * 100}`;

  return (
    <div
      className={`
        group
        overflow-hidden
        rounded-2xl
        glass-strong
        shadow-card
        hover:shadow-float
        transition-all
        duration-500
        hover-lift
        animate-in-up
        ${delay}
      `}
    >
      <div className="relative overflow-hidden">
        <img
          src={examCover}
          alt={exam.name}
          className={`
            ${isFeatured ? "h-40" : "h-32"}
            w-full
            object-cover
            transition-transform
            duration-700
            group-hover:scale-110
          `}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Shimmer hover effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

        {/* Category */}
        <div className="absolute left-4 top-4">
          <span className="rounded-full gradient-exam px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-lg backdrop-blur-sm">
            {exam.category}
          </span>
        </div>

        {/* Starts in */}
        <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-success/90 px-3 py-1.5 backdrop-blur-sm shadow-lg">
          <div className="h-2 w-2 animate-pulse rounded-full bg-success-foreground" />
          <span className="text-xs font-medium text-success-foreground">
            Starts in {exam.startsIn}
          </span>
        </div>

        {/* Title + meta */}
        <div className="absolute bottom-4 left-4 right-4">
          <h3
            className={`
              ${isFeatured ? "text-2xl" : "text-xl"}
              font-bold
              text-primary-foreground
              drop-shadow-lg
            `}
          >
            {exam.name}
          </h3>

          <div className="mt-2 flex items-center gap-4 text-sm text-primary-foreground/90">
            <span className="flex items-center gap-1.5 rounded-full bg-black/20 px-2 py-0.5 backdrop-blur-sm">
              <Calendar className="h-3.5 w-3.5" />
              {exam.code} • {exam.duration}
            </span>

            <span className="flex items-center gap-1.5 rounded-full bg-black/20 px-2 py-0.5 backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5" />
              {exam.date}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between bg-gradient-to-r from-transparent to-primary/5 p-4">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-gradient-to-br from-primary/30 to-accent/30 shadow-sm backdrop-blur-sm"
                style={{ transform: `translateX(${i * 2}px)` }}
              >
                <span className="text-[10px] font-semibold text-primary">
                  {String.fromCharCode(64 + i)}
                </span>
              </div>
            ))}
          </div>

          <span className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">
              {exam.students}
            </span>{" "}
            students active
          </span>
        </div>

        <Link to="/exam-rules">
          <Button
            variant="exam"
            className="group/btn shadow-lg transition-all duration-300 hover:shadow-xl"
          >
            Take Exam
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
          </Button>
        </Link>
      </div>
    </div>
  );
}




export default function Dashboard() {
  const upcomingExams = [
    {
      code: "MAT301",
      name: "Linear Algebra",
      category: "MATHEMATICS",
      date: "Tomorrow, 9:00 AM",
      duration: "90 min",
      students: 24,
      startsIn: "18h",
    },
    {
      code: "PHY202",
      name: "Quantum Mechanics",
      category: "PHYSICS",
      date: "Wed, 2:00 PM",
      duration: "120 min",
      students: 31,
      startsIn: "2d",
    },
  ];

  return (
    <div className="flex h-screen bg-slate-200  overflow-hidden">
      
      <DashboardSidebar />

      <main className="flex-1 overflow-y-auto">
             
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className="mb-10">
            <h1 className="text-3xl font-bold text-foreground">
              <TypingAnimation typeSpeed={90} loop>
                Welcome back, Alex
              </TypingAnimation>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Review your upcoming schedule and system status.
            </p>
          </div>

          {/* Stats */}
          <div className="mb-10 grid gap-4 sm:grid-cols-3">
            <StatCard icon={CheckCircle2} label="Exams Completed" value="12" variant="success" />
            <StatCard icon={TrendingUp} label="Average Score" value="88.4%" />
            <StatCard icon={AlertTriangle} label="Pending Exams" value="01" variant="warning" />
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* LEFT */}
            <div className="lg:col-span-2 space-y-8">
              {/* Upcoming Exam */}
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <Calendar className="h-5 w-5 text-primary" />
                  Upcoming Exam
                  
                </h2>
                <span className="text-sm text-primary cursor-pointer hover:underline">View Schedule</span>
              </div>

           <ExamCard exam={upcomingExams[0]} index={0} isFeatured />

              {/* More Exams */}
            <div>
                <div className="mb-4 flex items-center justify-between animate-in-fade delay-400">
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                    <div className="p-1.5 rounded-lg bg-primary/10">
                      <Clock className="h-5 w-5 text-primary" />
                    </div>
                    More Upcoming Exams
                  </h2>
                  <span className="text-sm text-muted-foreground glass-subtle px-3 py-1 rounded-full">This Week</span>
                </div>
                <div className="space-y-4">
                  {upcomingExams.map((exam, index) => (
                    <ExamCard key={exam.code} exam={exam} index={index + 1} />
                  ))}
                </div>
              </div>
            </div>
                  

            {/* RIGHT */}
            <div className="space-y-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide">Activity Log</h3>

              <ActivityItem
                icon={CheckCircle2}
                color="bg-emerald-500"
                title="Mathematics Final Graded"
                subtitle="98/100 • 3h ago"
              />
              <ActivityItem
                icon={Users}
                color="bg-blue-500"
                title="CS401 Study Pack"
                subtitle="Materials updated • 5h ago"
              />

              <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-4 text-white">
                <div className="flex gap-3">
                  <Lightbulb className="h-5 w-5" />
                  <p className="text-xs opacity-90">
                    Join the virtual lobby 15 minutes before your exam starts.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
