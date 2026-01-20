import { useState, useEffect, useCallback, useRef } from "react";
import { examData } from "@/data/questions.js";
import { useLocation, useNavigate } from "react-router-dom"; // Added useNavigate
import { AnimatePresence, motion } from "framer-motion";
import ExamHeader from "@/components/ExamHeader.jsx";
import QuestionProgress from "@/components/QuestionProgress.jsx";
import QuestionCard from "@/components/QuestionCard.jsx";
import QuestionNavigator from "@/components/QuestionNavigator.jsx";
import ExamNavigation from "@/components/ExamNavigation.jsx";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog.jsx";
import { 
  ShieldAlert, 
  CheckCircle2, 
  LayoutDashboard, 
  Trophy, 
  AlertTriangle 
} from "lucide-react"; // New Icons

import { useProctoring } from "../context/ProctoringContext";

const MAX_STRIKES = 100;

const Exam = () => {
  const location = useLocation();
  const navigate = useNavigate(); // For routing
  const username = location.state?.username || "Student";

  const {
    studentId,
    status,
    isConnected,
    isProctoring,
    attachVideoRef,
    attachCanvasRef,
    startProctoring,
    stopProctoring,
    sendEvent,
  } = useProctoring();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [answers, setAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
  const [timeRemaining, setTimeRemaining] = useState(examData.duration);
  const [showFinishDialog, setShowFinishDialog] = useState(false);
  const [examFinished, setExamFinished] = useState(false);

  // Strikes + Warning UI
  const [strikes, setStrikes] = useState(0);
  const [warningMsg, setWarningMsg] = useState("");
  const warningTimeoutRef = useRef(null);

  const totalQuestions = examData.questions.length;
  const currentQuestionData = examData.questions[currentQuestion - 1];
  const answeredQuestions = new Set(Object.keys(answers).map(Number));

  // --- Helpers ---

  const showWarning = useCallback((msg) => {
    setWarningMsg(msg);
    if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    warningTimeoutRef.current = setTimeout(() => {
      setWarningMsg("");
    }, 4000);
  }, []);

  const registerViolation = useCallback(
    (reason) => {
      setStrikes((prev) => {
        const next = prev + 1;
        const remaining = MAX_STRIKES - next;
        
        let prettyReason = "Violation detected";
        if (reason === "TAB_SWITCH") prettyReason = "Tab switch detected";
        if (reason === "FULLSCREEN_EXIT") prettyReason = "Fullscreen exited";
        if (reason === "WINDOW_BLUR") prettyReason = "Focus lost";

        const msg = remaining > 0
            ? `⚠️ ${prettyReason} (${next}/${MAX_STRIKES})`
            : `🚫 ${prettyReason}. Exam Terminated.`;

        showWarning(msg);

        // Proctor log
        try {
          sendEvent?.({
            type: "violation",
            reason,
            strike: next,
            max_strikes: MAX_STRIKES,
            message: msg,
            ts: Date.now(),
          });
        } catch {}

        // Auto-submit on Max Strikes
        if (next >= MAX_STRIKES) {
          setShowFinishDialog(false);
          setExamFinished(true);
          try { stopProctoring(); } catch {}
          // Exit fullscreen to show the modal properly
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        }

        return next;
      });
    },
    [sendEvent, showWarning, stopProctoring]
  );

  // --- Effects ---

  useEffect(() => {
    attachVideoRef(videoRef);
    attachCanvasRef(canvasRef);
    if (!isProctoring) startProctoring({ fps: 2 });

    return () => {
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    };
  }, []);

  // Strict Fullscreen
  useEffect(() => {
    const enterFullscreen = async () => {
      try {
        const elem = document.documentElement;
        if (!document.fullscreenElement && elem.requestFullscreen) {
          await elem.requestFullscreen();
        }
      } catch {}
    };
    enterFullscreen();

    const onFsChange = () => {
      if (!document.fullscreenElement && !examFinished) {
        registerViolation("FULLSCREEN_EXIT");
        setTimeout(enterFullscreen, 400); // Try to force back
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, [registerViolation, examFinished]);

  // Tab & Blur
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !examFinished) registerViolation("TAB_SWITCH");
    };
    const onBlur = () => {
      if (!examFinished) registerViolation("WINDOW_BLUR");
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", onBlur);
    };
  }, [registerViolation, examFinished]);

  // Timer
  useEffect(() => {
    if (examFinished) return;
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setExamFinished(true);
          try { stopProctoring(); } catch {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [examFinished, stopProctoring]);

  // --- Handlers ---

  const handleAnswerSelect = useCallback((answer) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion]: answer }));
  }, [currentQuestion]);

  const handlePrevious = useCallback(() => {
    if (currentQuestion > 1) setCurrentQuestion((prev) => prev - 1);
  }, [currentQuestion]);

  const handleNext = useCallback(() => {
    if (currentQuestion < totalQuestions) setCurrentQuestion((prev) => prev + 1);
    else setShowFinishDialog(true);
  }, [currentQuestion, totalQuestions]);

  const handleFlag = useCallback(() => {
    setFlaggedQuestions((prev) => {
      const newSet = new Set(prev);
      newSet.has(currentQuestion) ? newSet.delete(currentQuestion) : newSet.add(currentQuestion);
      return newSet;
    });
  }, [currentQuestion]);

  const confirmFinish = useCallback(() => {
    setExamFinished(true);
    setShowFinishDialog(false);
    stopProctoring();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, [stopProctoring]);


  // --- RENDER: RESULT SCREEN (Refined) ---
  if (examFinished) {
    const score = Object.entries(answers).reduce((acc, [qNum, ans]) => {
      const question = examData.questions[Number(qNum) - 1];
      return ans === question.correctAnswer ? acc + question.positivePoints : acc - question.negativePoints;
    }, 0);

    const isTerminated = strikes >= MAX_STRIKES;
    const percentage = Math.max(0, (score / (totalQuestions * 4)) * 100); // Assuming 4 pts per q

    return (
      <div className="min-h-screen bg-[#F3F4F6] font-sans flex items-center justify-center p-6 relative overflow-hidden">
        
        {/* Background Blobs */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-5%] w-[800px] h-[800px] bg-blue-200/40 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-200/40 rounded-full blur-[120px]" />
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10 w-full max-w-3xl bg-white/80 backdrop-blur-2xl rounded-[3rem] shadow-2xl border border-white/50 overflow-hidden"
        >
          {/* Header Banner */}
          <div className={`p-8 text-center border-b ${isTerminated ? 'bg-red-50/50 border-red-100' : 'bg-blue-50/50 border-blue-100'}`}>
            <div className={`mx-auto w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-lg ${
              isTerminated ? 'bg-red-500 text-white' : 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white'
            }`}>
              {isTerminated ? <ShieldAlert className="w-10 h-10" /> : <Trophy className="w-10 h-10" />}
            </div>
            
            <h1 className={`text-4xl font-black tracking-tight mb-2 ${isTerminated ? 'text-red-600' : 'text-slate-900'}`}>
              {isTerminated ? "Exam Terminated" : "Exam Submitted"}
            </h1>
            <p className="text-slate-500 font-medium text-lg">
              {isTerminated 
                ? "Maximum violation strikes reached. Your session has been flagged." 
                : "Your answers have been successfully recorded."}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="p-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {/* Score Card */}
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center">
                <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Final Score</span>
                <span className={`text-4xl font-black ${isTerminated ? 'text-slate-400' : 'text-blue-600'}`}>
                  {score.toFixed(1)}
                </span>
                <span className="text-xs font-medium text-slate-400 mt-1">Points</span>
              </div>

              {/* Status Card */}
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center">
                <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Status</span>
                <div className={`px-4 py-1.5 rounded-full text-sm font-bold mt-1 ${
                  isTerminated ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {isTerminated ? "Flagged" : "Verified"}
                </div>
              </div>

              {/* Strikes Card */}
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center relative overflow-hidden">
                <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Integrity</span>
                <div className="flex items-center gap-1 mt-1">
                  {[...Array(MAX_STRIKES)].map((_, i) => (
                    <div key={i} className={`w-3 h-3 rounded-full ${i < strikes ? 'bg-red-500' : 'bg-slate-200'}`} />
                  ))}
                </div>
                <span className="text-xs font-medium text-slate-400 mt-2">{strikes} Violations</span>
              </div>
            </div>

            {/* Action Area */}
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => navigate('/dashboard')}
                className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-lg shadow-xl shadow-slate-900/20 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <LayoutDashboard className="w-5 h-5" />
                Return to Dashboard
              </button>
              
              <div className="text-center">
                <p className="text-xs text-slate-400">
                  Session ID: <span className="font-mono">{studentId}</span> • {new Date().toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // --- RENDER: MAIN EXAM UI ---
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ExamHeader title={examData.title} studentId={username} timeRemaining={timeRemaining} onFinish={() => setShowFinishDialog(true)} />

      {/* Hidden Proctoring Elements */}
      <video ref={videoRef} autoPlay playsInline muted className="hidden" />
      <canvas ref={canvasRef} width="640" height="480" className="hidden" />

      {/* Warning Banner */}
      <AnimatePresence>
        {warningMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-0 right-0 z-50 flex justify-center pointer-events-none"
          >
            <div className="bg-red-500 text-white px-6 py-3 rounded-full shadow-2xl font-bold flex items-center gap-3 backdrop-blur-md bg-opacity-90 border border-red-400">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              {warningMsg}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Proctoring Status Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-2 flex justify-between items-center text-xs font-medium text-slate-500">
        <div className="flex items-center gap-4">
           <span className={`flex items-center gap-1.5 ${isConnected ? "text-emerald-600" : "text-red-600"}`}>
              <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-500" : "bg-red-500"} animate-pulse`} />
              {isConnected ? "AI Proctor Active" : "Reconnecting..."}
           </span>
           <span>Status: {status}</span>
        </div>
        <div className="flex items-center gap-2">
           <span>Strikes:</span>
           <div className="flex gap-1">
              {[...Array(MAX_STRIKES)].map((_, i) => (
                 <div key={i} className={`w-2 h-2 rounded-full ${i < strikes ? 'bg-red-500' : 'bg-slate-200'}`} />
              ))}
           </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1600px] mx-auto w-full p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
          
          {/* Left: Question Area */}
          <div className="lg:col-span-9 flex flex-col gap-6">
            <QuestionProgress current={currentQuestion} total={totalQuestions} />
            
            <div className="flex-1">
               <QuestionCard
                 question={currentQuestionData}
                 selectedAnswer={answers[currentQuestion]}
                 onAnswerSelect={handleAnswerSelect}
               />
            </div>

            <ExamNavigation
              currentQuestion={currentQuestion}
              totalQuestions={totalQuestions}
              isFlagged={flaggedQuestions.has(currentQuestion)}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onFlag={handleFlag}
            />
          </div>

          {/* Right: Navigation Grid */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm sticky top-6">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                   <LayoutDashboard className="w-4 h-4 text-blue-500" /> Question Palette
                </h3>
                <QuestionNavigator
                  totalQuestions={totalQuestions}
                  currentQuestion={currentQuestion}
                  answeredQuestions={answeredQuestions}
                  flaggedQuestions={flaggedQuestions}
                  onQuestionSelect={(q) => setCurrentQuestion(q)}
                />
                
                <div className="mt-6 pt-6 border-t border-slate-100">
                   <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span>Violations Limit</span>
                      <span className="font-bold text-slate-900">{MAX_STRIKES}</span>
                   </div>
                   <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${strikes > 1 ? 'bg-red-500' : 'bg-blue-500'}`} 
                        style={{ width: `${(strikes / MAX_STRIKES) * 100}%` }}
                      />
                   </div>
                </div>
            </div>
          </div>

        </div>
      </main>

      <AlertDialog open={showFinishDialog} onOpenChange={setShowFinishDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ready to Submit?</AlertDialogTitle>
            <AlertDialogDescription>
              You have answered <span className="font-bold text-slate-900">{Object.keys(answers).length}</span> out of <span className="font-bold text-slate-900">{totalQuestions}</span> questions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Review Answers</AlertDialogCancel>
            <AlertDialogAction onClick={confirmFinish} className="bg-slate-900 hover:bg-slate-800">
              Submit Exam
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Exam;  