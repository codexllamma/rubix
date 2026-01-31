import { ArrowLeft, ArrowRight, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";

const ExamNavigation = ({
  currentQuestion,
  totalQuestions,
  isFlagged,
  onPrevious,
  onNext,
  onFlag,
}) => {
  return (
    <div className="flex items-center justify-between mt-6">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          onClick={onPrevious}
          disabled={currentQuestion === 1}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous
        </Button>

       <Button
  variant="outline"
  onClick={onFlag}
  className={
    isFlagged
      ? "border-warning text-warning hover:bg-warning/10 hover:text-warning"
      : "border-warning text-warning hover:bg-warning/10 hover:text-warning"
  }
>
  <Flag className="w-4 h-4 mr-2" />
  Flag for Review
</Button>

      </div>

      <Button
        onClick={onNext}
        className="gap-2 bg-primary hover:bg-primary/90"
      >
        {currentQuestion === totalQuestions ? "Finish" : "Save & Next"}
        <ArrowRight className="w-4 h-4" />
      </Button>
    </div>
  );
};

export default ExamNavigation;
