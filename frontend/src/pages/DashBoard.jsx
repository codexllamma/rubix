import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
  ArrowRight,
  Calendar,
  Users,
  Video,
  Mic,
  Shield,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Link } from "react-router-dom";
import examCover from "@/assets/exam-cover.jpg";
import { ShinyButton } from "@/components/ui/shiny-button";
import { TypingAnimation } from "@/components/ui/typing-animation";


function StatCard({ icon: Icon, label, value, variant = "default" }) {
  const iconColors = {
    default: "text-primary bg-primary/10",
    success: "text-success bg-success/10",
    warning: "text-warning bg-warning/10",
  };

  return (
    <div className="flex items-center gap-4 rounded-xl bg-card p-5 shadow-card border border-primary/30">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-full ${iconColors[variant]}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
      </div>
    </div>
  );
}


function ActivityItem({ title, subtitle, icon: Icon, iconBg }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card/50 p-3">
      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${iconBg}`}>
        <Icon className="h-4 w-4 text-primary-foreground" />
      </div>
      <div>
        <p className="text-leg font-medium text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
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
    {
      code: "ENG401",
      name: "Technical Writing",
      category: "ENGLISH",
      date: "Thu, 10:30 AM",
      duration: "60 min",
      students: 18,
      startsIn: "3d",
    },
    {
      code: "CS450",
      name: "Machine Learning",
      category: "COMPUTER SCIENCE",
      date: "Fri, 1:00 PM",
      duration: "150 min",
      students: 27,
      startsIn: "4d",
    },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <DashboardSidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8">

          
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground">
              <TypingAnimation typeSpeed={90} loop={true}>
                Welcome back, Alex 👋
              </TypingAnimation>
            </h1>
            <p className="text-muted-foreground">
              Review your upcoming schedule and system status.
            </p>
          </div>

          {/* Stats */}
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <StatCard icon={CheckCircle2} label="Exams Completed" value="12" variant="success" />
            <StatCard icon={TrendingUp} label="Average Score" value="88.4%" />
            <StatCard icon={AlertTriangle} label="Pending Exams" value="01" variant="warning" />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">

            {/* LEFT COLUMN */}
            <div className="lg:col-span-2 space-y-6">
              {/* Upcoming Exam Heading */}
<div className="flex items-center justify-between">
  <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
    <Calendar className="h-5 w-5 text-primary" />
    Upcoming Exam
  </h2>

  <button className="text-sm font-medium text-primary hover:underline">
    View Schedule
  </button>
</div>

              {/* MAIN UPCOMING EXAM */}
              <div className="overflow-hidden rounded-xl bg-card shadow-card">
                <div className="relative">
                  <img src={examCover} className="h-36 w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />


                  <div className="absolute left-4 top-4">
                    <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                      COMPUTER SCIENCE
                    </span>
                  </div>

                  <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-success/90 px-3 py-1">
                    <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-success-foreground" />
                    <span className="text-xs font-medium text-success-foreground">
                      Starts in 45m
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-bold text-primary-foreground">
                      Advanced Algorithms
                    </h3>
                    <div className="mt-1 flex items-center gap-4 text-sm text-primary-foreground/80">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        CS401 • 120 Minutes
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Today, 11:30 AM
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4">
                  <span className="text-sm text-muted-foreground">
                    <strong className="text-foreground text-lg">18</strong> students active
                  </span>
                  <Link to="t/testingRules">
                    <ShinyButton
  className="
    inline-flex
    items-center
    gap-2
    h-9
    min-h-0
    px-4
    py-0
    text-sm
    leading-none
  "
>

                      Take Exam
                      
                    </ShinyButton>
                  </Link>
                </div>
              </div>

              
              <div>
                <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                  <Clock className="h-5 w-5 text-primary" />
                  More Upcoming Exams
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {upcomingExams.map((exam) => (
                    <div key={exam.code} className="overflow-hidden rounded-xl bg-card shadow-card">
                      <div className="relative">
                        <img src={examCover} className="h-32 w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                        <div className="absolute left-4 top-4">
                          <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                            {exam.category}
                          </span>
                        </div>

                        <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-success/90 px-3 py-1">
                          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-success-foreground" />
                          <span className="text-xs font-medium text-success-foreground">
                            Starts in {exam.startsIn}
                          </span>
                        </div>

                        <div className="absolute bottom-4 left-4 right-4">
                          <h3 className="text-xl font-bold text-primary-foreground">
                            {exam.name}
                          </h3>
                          <div className="mt-1 flex items-center gap-4 text-sm text-primary-foreground/80">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {exam.code} • {exam.duration}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {exam.date}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4">
                        <span className="text-sm text-muted-foreground">
                          <strong className="text-foreground text-lg">{exam.students}</strong> students active
                        </span>
                        <Link to="/testingRules">
                          <ShinyButton className="flex items-center gap-2 h-9 px-4 py-0 text-sm w-15">

                            Take Exam
                            
                          </ShinyButton>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            
            <div className="space-y-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
                Activity Log
              </h3>

              <ActivityItem
                icon={CheckCircle2}
                iconBg="bg-success"
                title="Mathematics Final Graded"
                subtitle="Achieved 98/100 • 3h ago"
              />
              <ActivityItem
                icon={Users}
                iconBg="bg-primary"
                title="CS401 Study Pack"
                subtitle="Materials updated • 5h ago"
              />

              <div className="rounded-xl gradient-exam p-4">
                <div className="flex gap-3">
                  <Lightbulb className="h-5 w-5 text-primary-foreground" />
                  <p className="text-xs text-primary-foreground/80">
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
