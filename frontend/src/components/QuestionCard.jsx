import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const QuestionCard = ({ question, selectedAnswer, onAnswerSelect }) => {
  return (
    <div className="bg-card rounded-xl p-6 shadow-sm max-w-8xl">
      <div className="flex items-center gap-3 mb-4">
        <Badge
          variant="secondary"
          className="bg-primary/10 text-primary font-medium"
        >
          {question.type}
        </Badge>

        <span className="text-sm text-muted-foreground">
          Points:{" "}
          <span className="text-success">
            +{question.positivePoints}
          </span>{" "}
          /{" "}
          <span className="text-destructive">
            -{question.negativePoints}
          </span>
        </span>
      </div>

      <h2 className="text-xl font-semibold text-foreground mb-6">
        {question.text}
      </h2>

      <RadioGroup
        value={selectedAnswer}
        onValueChange={onAnswerSelect}
        className="space-y-3"
      >
        {question.options.map((option) => (
          <div
            key={option.id}
            className={cn(
              "relative flex items-start gap-4 p-4 rounded-lg border-2 transition-all cursor-pointer",
              selectedAnswer === option.id
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 bg-card"
            )}
            onClick={() => onAnswerSelect(option.id)}
          >
            <RadioGroupItem
              value={option.id}
              id={option.id}
              className="mt-1"
            />

            <Label htmlFor={option.id} className="flex-1 cursor-pointer">
              <span className="font-medium text-base text-foreground block">
                {option.text}
              </span>

              {option.description && (
                <span className="text-sm text-muted-foreground mt-1 block">
                  {option.description}
                </span>
              )}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
};

export default QuestionCard;
