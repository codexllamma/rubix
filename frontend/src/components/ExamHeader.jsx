import { Clock } from "lucide-react";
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
    <header className="
       border-b border-border
       rounded-b-3xl
      px-8 py-6
      backdrop-blur
      shadow-xl
    ">
      <div className="flex items-center justify-between max-w-[89rem] mx-auto">
        
        
        <div>
          <h1 className="text-2xl font-bold text-foreground leading-tight">
            {title}
          </h1>
          <p className="text-base text-muted-foreground mt-1">
            Student ID: {studentId}
          </p>
        </div>

        
        <div className="flex items-center gap-6">
          
          
          <div className="
            flex items-center gap-3
            px-5 py-3
            rounded-full
            bg-blue-100/80
            border border-blue-300
            shadow-sm
          ">
            <Clock className="w-5 h-5 text-blue-700" />
            <span className="text-sm font-medium text-blue-900">
              Time left
            </span>

            <div className="flex items-center gap-1 font-mono text-lg font-bold text-blue-900">
              <span>{time.hours}</span>
              <span>:</span>
              <span>{time.minutes}</span>
              <span>:</span>
              <span>{time.seconds}</span>
            </div>
          </div>

          {/* FINISH BUTTON */}
          <Button
  onClick={onFinish}
  className="
    relative overflow-hidden
    p-6
    text-base font-semibold
    rounded-xl

    bg-gradient-to-r from-red-500 to-rose-600
    text-white

    shadow-lg
    backdrop-blur-lg
    border border-white/20

    transition-all duration-300 ease-out
    hover:scale-[1.05]
    hover:shadow-[0_12px_40px_-12px_rgba(255,255,255,0.6)]

    active:scale-[0.97]
  "
>
  {/* Glass highlight */}
  <span className="
    pointer-events-none
    absolute inset-0
    opacity-0
    bg-gradient-to-br
    from-white/40 via-white/10 to-transparent
    transition-opacity duration-300
    group-hover:opacity-100
  " />

  <span className="relative z-10">
    Finish Exam
  </span>
</Button>

        </div>
      </div>
    </header>
  );
};

export default ExamHeader;
