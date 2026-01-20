import { useState, useEffect, useCallback, useRef } from "react";
import { examData } from "@/data/questions.js";
import { useLocation } from "react-router-dom";

import ExamHeader from "@/components/ExamHeader.jsx";
import QuestionProgress from "@/components/QuestionProgress.jsx";
import QuestionCard from "@/components/QuestionCard.jsx";
import QuestionNavigator from "@/components/QuestionNavigator.jsx";
import ExamNavigation from "@/components/ExamNavigation.jsx";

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

import { useProctoring } from "../context/ProctoringContext";

const Exam = () => {
  const location = useLocation();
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
  } = useProctoring();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [answers, setAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
  const [timeRemaining, setTimeRemaining] = useState(examData.duration);
  const [showFinishDialog, setShowFinishDialog] = useState(false);
  const [examFinished, setExamFinished] = useState(false);

  const [violationCount, setViolationCount] = useState(0);

  const totalQuestions = examData.questions.length;
  const currentQuestionData = examData.questions[currentQuestion - 1];
  const answeredQuestions = new Set(Object.keys(answers).map(Number));

  // ✅ Attach refs + start monitoring ON EXAM PAGE
  useEffect(() => {
  console.log("✅ Exam mounted. Attaching refs + starting proctoring...");

  attachVideoRef(videoRef);
  attachCanvasRef(canvasRef);

  console.log("videoRef.current:", videoRef.current);
  console.log("canvasRef.current:", canvasRef.current);

  if (!isProctoring) {
    console.log("🚀 Calling startProctoring()");
    startProctoring({ fps: 2 });
  }
}, []);


  // fullscreen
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
      if (!document.fullscreenElement) {
        setViolationCount((v) => v + 1);
      }
    };

    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // tab switch
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) setViolationCount((v) => v + 1);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // timer
  useEffect(() => {
    if (examFinished) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setExamFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examFinished]);

  const handleAnswerSelect = useCallback(
    (answer) => {
      setAnswers((prev) => ({ ...prev, [currentQuestion]: answer }));
    },
    [currentQuestion]
  );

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

  const handleQuestionSelect = useCallback((q) => setCurrentQuestion(q), []);

  const handleFinishExam = useCallback(() => setShowFinishDialog(true), []);

  const confirmFinish = useCallback(() => {
    setExamFinished(true);
    setShowFinishDialog(false);
    stopProctoring();
  }, [stopProctoring]);

  if (examFinished) {
    const score = Object.entries(answers).reduce((acc, [qNum, ans]) => {
      const question = examData.questions[Number(qNum) - 1];
      return ans === question.correctAnswer
        ? acc + question.positivePoints
        : acc - question.negativePoints;
    }, 0);

    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-card p-8 rounded-2xl shadow-lg text-center max-w-md w-full border border-border">
          <h1 className="text-2xl font-bold text-foreground mb-4">Exam Completed</h1>
          <p className="text-xl font-semibold text-primary mb-2">Score: {score.toFixed(1)}</p>
          <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium">
            Violations: {violationCount}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ExamHeader title={examData.title} studentId={username} timeRemaining={timeRemaining} onFinish={handleFinishExam} />

      {/* ✅ Hidden camera elements for monitoring */}
      <video ref={videoRef} autoPlay playsInline muted className="hidden" />
      <canvas ref={canvasRef} width="640" height="480" className="hidden" />

      {/* status chip */}
      <div className="px-6 pt-3 max-w-7xl mx-auto w-full">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border
          ${isConnected ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"}`}
        >
          {isConnected ? "MONITORING ACTIVE" : "DISCONNECTED"} • {status} • {studentId}
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-6 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
          <div className="lg:col-span-2 space-y-6">
            <QuestionProgress current={currentQuestion} total={totalQuestions} />

            <QuestionCard
              question={currentQuestionData}
              selectedAnswer={answers[currentQuestion]}
              onAnswerSelect={handleAnswerSelect}
            />

            <ExamNavigation
              currentQuestion={currentQuestion}
              totalQuestions={totalQuestions}
              isFlagged={flaggedQuestions.has(currentQuestion)}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onFlag={handleFlag}
            />
          </div>

          <div className="space-y-6">
            <QuestionNavigator
              totalQuestions={totalQuestions}
              currentQuestion={currentQuestion}
              answeredQuestions={answeredQuestions}
              flaggedQuestions={flaggedQuestions}
              onQuestionSelect={handleQuestionSelect}
            />

            <div className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              Violations Recorded: {violationCount}
            </div>
          </div>
        </div>
      </main>

      <AlertDialog open={showFinishDialog} onOpenChange={setShowFinishDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Finish Exam?</AlertDialogTitle>
            <AlertDialogDescription>
              You have answered {Object.keys(answers).length} out of {totalQuestions} questions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continue Exam</AlertDialogCancel>
            <AlertDialogAction onClick={confirmFinish} className="bg-destructive hover:bg-destructive/90">
              Submit Exam
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Exam;
