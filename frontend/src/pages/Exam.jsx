import { useState, useEffect, useCallback } from "react";
import { examData } from "@/data/questions.js";

import ExamHeader from "@/components/ExamHeader.jsx";
import QuestionProgress from "@/components/QuestionProgress.jsx";
import QuestionCard from "@/components/QuestionCard.jsx";
import QuestionNavigator from "@/components/QuestionNavigator.jsx";
import ExamNavigation from "@/components/ExamNavigation.jsx";
import ExamResults from "@/components/ExamResults.jsx";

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

const Exam = () => {
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [answers, setAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
  const [timeRemaining, setTimeRemaining] = useState(examData.duration);
  const [showFinishDialog, setShowFinishDialog] = useState(false);
  const [examFinished, setExamFinished] = useState(false);

  const totalQuestions = examData.questions.length;
  const currentQuestionData = examData.questions[currentQuestion - 1];
  const answeredQuestions = new Set(
    Object.keys(answers).map(Number)
  );

  /* ---------------- ENTER FULLSCREEN ON PAGE LOAD ---------------- */
  useEffect(() => {
    const elem = document.documentElement;

    if (!document.fullscreenElement && elem.requestFullscreen) {
      elem.requestFullscreen().catch(() => {
        // silently fail if browser blocks it
      });
    }
  }, []);

  /* ---------------- TIMER ---------------- */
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

  /* ---------------- HANDLERS ---------------- */
  const handleAnswerSelect = useCallback(
    (answer) => {
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion]: answer,
      }));
    },
    [currentQuestion]
  );

  const handlePrevious = useCallback(() => {
    if (currentQuestion > 1) {
      setCurrentQuestion((prev) => prev - 1);
    }
  }, [currentQuestion]);

  const handleNext = useCallback(() => {
    if (currentQuestion < totalQuestions) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      setShowFinishDialog(true);
    }
  }, [currentQuestion, totalQuestions]);

  const handleFlag = useCallback(() => {
    setFlaggedQuestions((prev) => {
      const newSet = new Set(prev);
      newSet.has(currentQuestion)
        ? newSet.delete(currentQuestion)
        : newSet.add(currentQuestion);
      return newSet;
    });
  }, [currentQuestion]);

  const handleQuestionSelect = useCallback((q) => {
    setCurrentQuestion(q);
  }, []);

  const handleFinishExam = useCallback(() => {
    setShowFinishDialog(true);
  }, []);

 const confirmFinish = useCallback(() => {
    setExamFinished(true);
    setShowFinishDialog(false);
  }, []);

  if (examFinished) {
    const score = Object.entries(answers).reduce((acc, [qNum, ans]) => {
      const question = examData.questions[Number(qNum) - 1];
      if (ans === question.correctAnswer) {
        return acc + question.positivePoints;
      }
      return acc - question.negativePoints;
    }, 0);

    const timeTaken = examData.duration - timeRemaining;

    return (
      <ExamResults
        examTitle={examData.title}
        studentId={examData.studentId}
        timeTaken={timeTaken}
        totalDuration={examData.duration}
        totalQuestions={totalQuestions}
        answeredCount={Object.keys(answers).length}
        score={score}
      />
    );
  }

  /* ---------------- RESULT SCREEN ---------------- */
  if (examFinished) {
    const score = Object.entries(answers).reduce(
      (acc, [qNum, ans]) => {
        const question =
          examData.questions[Number(qNum) - 1];
        return ans === question.correctAnswer
          ? acc + question.positivePoints
          : acc - question.negativePoints;
      },
      0
    );

    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="bg-card p-8 rounded-2xl shadow-lg text-center max-w-md">
          <h1 className="text-2xl font-bold text-foreground mb-4">
            Exam Completed
          </h1>
          <p className="text-xl font-semibold text-primary">
            Score: {score.toFixed(1)} points
          </p>
        </div>
      </div>
    );
  }

  /* ---------------- MAIN EXAM UI ---------------- */
  return (
    <div className="min-h-screen bg-background">
      <ExamHeader
        title={examData.title}
        studentId={examData.studentId}
        timeRemaining={timeRemaining}
        onFinish={handleFinishExam}
      />

      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <QuestionProgress
              current={currentQuestion}
              total={totalQuestions}
            />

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

          <QuestionNavigator
            totalQuestions={totalQuestions}
            currentQuestion={currentQuestion}
            answeredQuestions={answeredQuestions}
            flaggedQuestions={flaggedQuestions}
            onQuestionSelect={handleQuestionSelect}
          />
        </div>
      </main>

      <AlertDialog
        open={showFinishDialog}
        onOpenChange={setShowFinishDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Finish Exam?
            </AlertDialogTitle>
            <AlertDialogDescription>
              You have answered{" "}
              {Object.keys(answers).length} out of{" "}
              {totalQuestions} questions.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>
              Continue Exam
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmFinish}
              className="bg-destructive hover:bg-destructive/90"
            >
              Submit Exam
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Exam;

