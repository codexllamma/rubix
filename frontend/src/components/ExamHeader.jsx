import { Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

const ExamHeader = ({ title, studentId, timeRemaining, onFinish }) => {
  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return {
      hours: hrs.toString().padStart(2, "0"),
      minutes: mins.toString().padStart(2, "0"),
      seconds: secs.toString().padStart(2, "0"),
    };
  };

  const time = formatTime(timeRemaining);

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
         

          <div>
            <h1 className="font-semibold text-foreground">{title}</h1>
            <p className="text-sm text-muted-foreground">
              Student ID: {studentId}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-foreground text-card px-4 py-2 rounded-full flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span className="text-sm">Time left</span>
            <span className="font-mono font-bold">{time.hours}</span>
            <span>:</span>
            <span className="font-mono font-bold">{time.minutes}</span>
            <span>:</span>
            <span className="font-mono font-bold">{time.seconds}</span>
          </div>

       

          <Button variant="destructive" onClick={onFinish}>
            Finish Exam
          </Button>
        </div>
      </div>
    </header>
  );
};

export default ExamHeader;
