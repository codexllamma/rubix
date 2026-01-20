import { cn } from "@/lib/utils";

const QuestionNavigator = ({
  totalQuestions,
  currentQuestion,
  answeredQuestions,
  flaggedQuestions,
  onQuestionSelect,
}) => {
  const getButtonClass = (questionNum) => {
    const isCurrent = questionNum === currentQuestion;
    const isFlagged = flaggedQuestions.has(questionNum);
    const isAnswered = answeredQuestions.has(questionNum);

    let baseClass = "border-2 ";

    if (isCurrent) {
      baseClass += "border-blue-500  ring-2 ring-foreground/20 ";
    } else {
      baseClass += "border-transparent ";
    }

    if (isFlagged) {
      return baseClass + "bg-warning text-warning-foreground";
    }
    if (isAnswered) {
      return baseClass + "bg-success text-success-foreground";
    }

    return (
      baseClass +
      "bg-not-visited text-muted-foreground hover:bg-muted"
    );
  };

  return (
    <div className="bg-card rounded-xl p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-foreground mb-4">
        Question Navigator
      </h3>

      <div className="grid grid-cols-5 gap-2 mb-6">
        {Array.from({ length: totalQuestions }, (_, i) => i + 1).map(
          (num) => (
            <button
              key={num}
              onClick={() => onQuestionSelect(num)}
              className={cn(
                "w-10 h-10 rounded-lg text-base font-medium transition-all",
                getButtonClass(num)
              )}
            > 
              {num}
            </button>
          )
        )}
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-success"></div>
          <span className="text-muted-foreground">Answered</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-warning"></div>
          <span className="text-muted-foreground">
            Flagged for Review
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-not-visited"></div>
          <span className="text-muted-foreground">Not Visited</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-blue-500"></div>
          <span className="text-muted-foreground">
            Current Question
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuestionNavigator;
