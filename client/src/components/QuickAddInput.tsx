import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ViewType } from "@shared/schema";

interface QuickAddInputProps {
  onAdd: (text: string) => void;
  viewContext: ViewType;
  className?: string;
  date?: string;
}

export function QuickAddInput({ onAdd, viewContext, className, date }: QuickAddInputProps) {
  const [value, setValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const placeholders = {
    monthly: "Add a goal or event for this month...",
    weekly: "Add a task for this week...",
    daily: "What's on your mind today?",
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onAdd(value.trim());
      setValue("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn("relative", className)}>
      <div
        className={cn(
          "flex items-center gap-2 rounded-full border bg-background px-4 py-2",
          "transition-all duration-200",
          isFocused && "ring-2 ring-ring ring-offset-2"
        )}
      >
        <Plus className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholders[viewContext]}
          className="flex-1 bg-transparent border-none outline-none text-base placeholder:text-muted-foreground"
          data-testid="input-quick-add"
        />
        {value && (
          <kbd className="hidden sm:inline-flex items-center gap-1 rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
            Enter
          </kbd>
        )}
      </div>
    </form>
  );
}
