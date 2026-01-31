import { Progress } from "@/components/ui/progress";

const QuestionProgress = ({ current, total }) => {
  const percentage = (current / total) * 100;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-foreground">
          Question {current} of {total}
        </span>

        <span className="text-sm text-muted-foreground">
          {Math.round(percentage)}% Complete
        </span>
      </div>

      <Progress value={percentage} className="h-2" />
    </div>
  );
};

export default QuestionProgress;
