import { type AISuggestion } from "@shared/schema";
import { Sparkles, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AIInsightCardProps {
  suggestion: AISuggestion;
  onAccept?: (id: string) => void;
  onDismiss?: (id: string) => void;
  className?: string;
}

export function AIInsightCard({ 
  suggestion, 
  onAccept, 
  onDismiss,
  className 
}: AIInsightCardProps) {
  const shouldShowActions = suggestion.accepted === null || suggestion.accepted === undefined;

  return (
    <div
      className={cn(
        "group relative rounded-lg border bg-card p-4",
        "animate-in slide-in-from-right-5 duration-200",
        className
      )}
      data-testid={`ai-suggestion-${suggestion.id}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-normal italic leading-relaxed text-foreground">
            {suggestion.content}
          </p>
          
          {shouldShowActions && (
            <div className="flex items-center gap-2 mt-3">
              <Button
                size="sm"
                variant="default"
                onClick={() => onAccept?.(suggestion.id)}
                data-testid={`button-accept-suggestion-${suggestion.id}`}
              >
                <Check className="w-3 h-3 mr-1" />
                Accept
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onDismiss?.(suggestion.id)}
                data-testid={`button-dismiss-suggestion-${suggestion.id}`}
              >
                Dismiss
              </Button>
            </div>
          )}
        </div>
        
        {!shouldShowActions && (
          <button
            onClick={() => onDismiss?.(suggestion.id)}
            className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Remove"
            data-testid={`button-remove-suggestion-${suggestion.id}`}
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>
    </div>
  );
}
