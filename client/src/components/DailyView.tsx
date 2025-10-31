import { type Task, type AISuggestion } from "@shared/schema";
import { TaskCard } from "./TaskCard";
import { AIInsightCard } from "./AIInsightCard";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDroppable } from "@dnd-kit/core";
import { format, addDays, subDays, isToday } from "date-fns";

interface DailyViewProps {
  tasks: Task[];
  suggestions: AISuggestion[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onTaskToggle: (id: string, completed: boolean) => void;
  onTaskUpdate: (id: string, updates: Partial<Task>) => void;
  onTaskDelete?: (id: string) => void;
  onAcceptSuggestion: (id: string) => void;
  onDismissSuggestion: (id: string) => void;
}

export function DailyView({ 
  tasks,
  suggestions,
  currentDate,
  onDateChange,
  onTaskToggle,
  onTaskUpdate,
  onTaskDelete,
  onAcceptSuggestion,
  onDismissSuggestion
}: DailyViewProps) {
  const dateStr = format(currentDate, "yyyy-MM-dd");
  const todayTasks = tasks.filter(t => t.date === dateStr);
  const tomorrowTasks = tasks.filter(t => t.date === format(addDays(currentDate, 1), "yyyy-MM-dd"));
  
  const highPriorityTasks = todayTasks.filter(t => t.priority === "high" && !t.completed);
  const mediumPriorityTasks = todayTasks.filter(t => t.priority === "medium" && !t.completed);
  const lowPriorityTasks = todayTasks.filter(t => t.priority === "low" && !t.completed);
  const completedTasks = todayTasks.filter(t => t.completed);

  const dailySuggestions = suggestions.filter(s => s.viewContext === "daily");

  const { setNodeRef, isOver } = useDroppable({
    id: dateStr,
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div 
      ref={setNodeRef}
      className={cn(
        "h-[calc(100vh-4rem)] overflow-y-auto",
        isOver && "bg-primary/5"
      )}
    >
      <div className="max-w-2xl mx-auto py-12 px-6 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-muted-foreground mb-2">
              {getGreeting()}, {isToday(currentDate) ? "it's" : ""}{" "}
              {format(currentDate, "EEEE")}
            </div>
            <h1 className="text-3xl font-semibold">
              {format(currentDate, "MMMM d, yyyy")}
            </h1>
          </div>
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDateChange(subDays(currentDate, 1))}
              data-testid="button-prev-day"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDateChange(new Date())}
              data-testid="button-today-daily"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Today
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDateChange(addDays(currentDate, 1))}
              data-testid="button-next-day"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {dailySuggestions.length > 0 && (
          <div className="space-y-3">
            {dailySuggestions.map((suggestion) => (
              <AIInsightCard
                key={suggestion.id}
                suggestion={suggestion}
                onAccept={onAcceptSuggestion}
                onDismiss={onDismissSuggestion}
              />
            ))}
          </div>
        )}

        {todayTasks.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <Calendar className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">No tasks scheduled</h3>
            <p className="text-sm text-muted-foreground">
              Use the quick-add bar above to add your first task for today
            </p>
          </div>
        ) : (
          <>
            {highPriorityTasks.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-medium text-destructive">High Priority</h2>
                <div className="space-y-3">
                  {highPriorityTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      variant="spacious"
                      onToggle={onTaskToggle}
                      onUpdate={onTaskUpdate}
                      onDelete={onTaskDelete}
                    />
                  ))}
                </div>
              </div>
            )}

            {mediumPriorityTasks.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-medium">Today's Tasks</h2>
                <div className="space-y-3">
                  {mediumPriorityTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      variant="spacious"
                      onToggle={onTaskToggle}
                      onUpdate={onTaskUpdate}
                      onDelete={onTaskDelete}
                    />
                  ))}
                </div>
              </div>
            )}

            {lowPriorityTasks.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-medium text-muted-foreground">If Time Permits</h2>
                <div className="space-y-3">
                  {lowPriorityTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      variant="spacious"
                      onToggle={onTaskToggle}
                      onUpdate={onTaskUpdate}
                      onDelete={onTaskDelete}
                    />
                  ))}
                </div>
              </div>
            )}

            {completedTasks.length > 0 && (
              <div className="space-y-4 pb-8">
                <h2 className="text-lg font-medium text-muted-foreground">Completed</h2>
                <div className="space-y-3">
                  {completedTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      variant="spacious"
                      onToggle={onTaskToggle}
                      onUpdate={onTaskUpdate}
                      onDelete={onTaskDelete}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tomorrowTasks.length > 0 && (
          <details className="border-t pt-6">
            <summary className="cursor-pointer text-sm font-medium text-muted-foreground mb-4">
              Tomorrow's Preview ({tomorrowTasks.length} tasks)
            </summary>
            <div className="space-y-2">
              {tomorrowTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="text-sm text-muted-foreground flex items-center gap-2"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />
                  {task.title}
                </div>
              ))}
              {tomorrowTasks.length > 5 && (
                <div className="text-xs text-muted-foreground">
                  +{tomorrowTasks.length - 5} more tasks
                </div>
              )}
            </div>
          </details>
        )}
      </div>
    </div>
  );
}
