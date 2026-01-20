import React, { use, useEffect } from "react";
import {
  Award,
  Clock,
  Target,
  TrendingUp,
  User,
  FileText,
  Sparkles,
  Trophy,
  Zap,
  BarChart3,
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

import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { cn } from "@/lib/utils";
import resultbg from "@/assets/resultbg.jpg";
import { TextGenerateEffect } from "./ui/text-generate-effect";
import { motion } from "framer-motion";
import { useState } from "react";

const Skeleton = ({ children, className }) => (
  <div
    className={cn(
      "flex w-full  rounded-xl",
      "bg-gradient-to-br from-primary/5 via-transparent to-accent/5",
      "border border-white/10",
      className
    )}
  >
    {children}
  </div>
);


const ScoreCircle = ({ score }) => {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-32 h-32">
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-emerald-500/30 to-primary/30 blur-xl animate-pulse" />

      <svg className="w-32 h-32 transform -rotate-90 relative z-10">
        <circle
          cx="64"
          cy="64"
          r="45"
          stroke="currentColor"
          strokeWidth="8"
          fill="none"
          className="text-white/10"
        />
        <circle
          cx="64"
          cy="64"
          r="45"
          stroke="url(#scoreGradient)"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-primary bg-clip-text text-transparent">
          {score.toFixed(1)}
        </span>
        <span className="text-xs text-muted-foreground">Points</span>
      </div>
    </div>
  );
};
const gridVariants = {
  hidden: {
    opacity: 0,
    scale: 0.96,
    filter: "blur(12px)",
  },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.9,
      ease: "easeOut",
      staggerChildren: 0.08,
    },
  },
};






const ExamResults = () => {
  const [activeIndex, setActiveIndex] = React.useState(null);
const [showHeader, setShowHeader] = useState(false);

useEffect(() => {
  const timer = setTimeout(() => {
    setShowHeader(true);
  }, 1000);

  return () => clearTimeout(timer);
}, []);
  const items = [
    {
      title: "Final Score",
      description: "Your overall performance",
      icon: <Trophy className="w-4 h-4" />,
      className: "md:col-span-2",
      header: (
        <Skeleton className="items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <ScoreCircle score={88.5} />
            <div className="flex items-center gap-2 text-emerald-500 text-sm">
              <Sparkles className="w-4 h-4" />
              Excellent Performance
            </div>
          </div>
        </Skeleton>
      ),
    },
    {
      title: "Exam Info",
      description: "Advanced Algorithms – Final Exam",
      icon: <FileText className="w-4 h-4" />,
      header: (
        <Skeleton className="flex-col justify-center p-4 gap-3">
          <div className="flex items-center gap-3 text-lg">
            <User className="w-4 h-4 text-primary" />
            <span>STU-2024-001</span>
          </div>
          <div className="flex items-center gap-3 text-lg">
            <Clock className="w-4 h-4 text-amber-500" />
            <span>120 minutes</span>
          </div>
          <div className="flex items-center gap-3 text-lg">
            <Zap className="w-4 h-4 text-emerald-500" />
            <span>75 minutes used</span>
          </div>
        </Skeleton>
      ),
    },
    {
      title: "Questions Breakdown",
      description: "Answered vs Skipped",
      icon: <Target className="w-4 h-4" />,
      header: (
        <Skeleton className="items-center justify-center">
          <ResponsiveContainer width="100%" height={120}>
            <PieChart>
              <Pie
                data={[
                  { value: 47, color: "#22c55e" },
                  { value: 3, color: "#f97316" },
                ]}
                dataKey="value"
                innerRadius={30}
                outerRadius={50}
              >
                <Cell fill="#22c55e" />
                <Cell fill="#f97316" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </Skeleton>
      ),
    },
    {
      title: "Performance Metrics",
      description: "Completion & Time",
      icon: <BarChart3 className="w-4 h-4" />,
       className: "md:col-span-2 md:col-start-2",
      header: (
        <Skeleton className="items-center justify-center p-4">
          <ResponsiveContainer width="100%" height={140}>
            <BarChart
              data={[
                { name: "Completion", value: 94 },
                { name: "Time Used", value: 63 },
              ]}
              layout="vertical"
            >
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={90}  />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Skeleton>
      ),
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      
      <div
        className="fixed inset-0 z-0 bg-cover bg-center"
        style={{
          backgroundImage:
            `url(${resultbg})`,
        }}
      />

      
      <div className="pointer-events-none fixed inset-0 z-[1] backdrop-blur-2xl bg-white/5 dark:bg-black/15" />

      
      <div className="pointer-events-none fixed inset-0 z-[2]">
        <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-primary/10 to-transparent" />
        <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/5 to-transparent" />
      </div>

      
      <main className="relative z-10">
        <div className="p-6 lg:p-8 max-w-6xl mx-auto">
          {/* Header */}
          <div className=" glass rounded-2xl p-8 border border-white/20">
          <motion.div
  initial="hidden"
  animate={showHeader ? "visible" : "hidden"}
  className=" glass rounded-2xl p-8 border border-white/20"
>
            <h1 className="text-5xl font-extrabold  text-slate-900 flex items-center gap-2">
              <TextGenerateEffect words={"Exam Completed !"} />
            </h1>
             <p className="text-muted-foreground">
              Your responses have been submitted successfully
            </p>
            </motion.div>
           
          </div>

          {/* Bento Grid */}
          <motion.div
  variants={gridVariants}
  initial="hidden"
  animate="visible"
>
          <BentoGrid className="md:auto-rows-[18rem] overflow-visible">
            {items.map((item, index) => (
              <BentoGridItem
                key={index}
                {...item}
                isActive={activeIndex === index}
                hasActive={activeIndex !== null}
                onActivate={() =>
                  setActiveIndex(activeIndex === index ? null : index)
                }
              />
            ))}
          </BentoGrid>
</motion.div>
          {/* Bottom Stats */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass rounded-xl p-4 border border-blue-700 flex items-center gap-4
  bg-white/85 dark:bg-black/70 isolate">

  <div className="w-12 h-12 rounded-xl  flex items-center justify-center">
    <Award className="w-6 h-6 text-blue-500" />
  </div>

  <div className="flex flex-col justify-center">
    <span className="text-sm text-muted-foreground">
      Rank
    </span>
    <span className="text-xl font-bold text-foreground leading-tight">
      Top 15%
    </span>
  </div>

</div>

            <div className="glass rounded-xl p-4 border border-blue-700 flex items-center gap-4
  bg-white/85 dark:bg-black/70 isolate">

  <div className="w-12 h-12 rounded-xl  flex items-center justify-center">
    <TrendingUp className="w-6 h-6 text-purple-500" />
  </div>

  <div className="flex flex-col justify-center">
    <span className="text-sm text-muted-foreground">
      Improvement
    </span>
    <span className="text-xl font-bold text-emerald-500 leading-tight">
      +12%
    </span>
  </div>

</div>

            <div className="glass rounded-xl p-4 border border-blue-700 flex items-center gap-4
  bg-white/85 dark:bg-black/70 isolate">

  <div className="w-12 h-12 rounded-xl  flex items-center justify-center">
    <Clock className="w-6 h-6 text-amber-500" />
  </div>

  <div className="flex flex-col justify-center">
    <span className="text-sm text-muted-foreground">
      Avg. per Question
    </span>
    <span className="text-xl font-bold text-foreground leading-tight">
      1m 36s
    </span>
  </div>

</div>

          </div>

        </div>
      </main>
    </div>
  );
};

export default ExamResults;
