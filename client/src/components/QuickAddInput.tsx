import { useState } from "react";
import { Plus, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ViewType } from "@shared/schema";

interface QuickAddInputProps {
  onAdd: (text: string) => Promise<void> | void;
  viewContext: ViewType;
  className?: string;
  date?: string;
}

export function QuickAddInput({ onAdd, viewContext, className, date }: QuickAddInputProps) {
  const [value, setValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const placeholders = {
    monthly: "Add a goal or event for this month...",
    weekly: "Try: 'urgent meeting tomorrow 2hr'",
    daily: "Try: 'workout 30min' or 'buy groceries'",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !isLoading) {
      setIsLoading(true);
      try {
        await onAdd(value.trim());
        setValue("");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn("relative", className)}>
      <div
        className={cn(
          "flex items-center gap-2 rounded-full border bg-background px-4 py-2",
          "transition-all duration-200",
          isFocused && "ring-2 ring-ring ring-offset-2",
          isLoading && "opacity-75"
        )}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 text-primary flex-shrink-0 animate-spin" />
        ) : (
          <Plus className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        )}
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholders[viewContext]}
          className="flex-1 bg-transparent border-none outline-none text-base placeholder:text-muted-foreground disabled:opacity-50"
          disabled={isLoading}
          data-testid="input-quick-add"
        />
        {isLoading && (
          <span className="text-xs text-muted-foreground animate-pulse flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            AI parsing...
          </span>
        )}
        {value && !isLoading && (
          <kbd className="hidden sm:inline-flex items-center gap-1 rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
            Enter
          </kbd>
        )}
        {!value && !isLoading && isFocused && (
          <span className="hidden sm:inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Sparkles className="w-3 h-3" />
            AI-powered
          </span>
        )}
      </div>
    </form>
  );
}
