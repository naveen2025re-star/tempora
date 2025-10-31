import { type Task } from "@shared/schema";
import { TaskCard } from "./TaskCard";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDroppable } from "@dnd-kit/core";
import { 
  format, 
  startOfWeek, 
  addDays, 
  isToday, 
  isSameDay,
  addWeeks,
  subWeeks,
  getWeek
} from "date-fns";

interface WeeklyViewProps {
  tasks: Task[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onDayClick: (date: Date) => void;
  onTaskToggle: (id: string, completed: boolean) => void;
  onTaskUpdate: (id: string, updates: Partial<Task>) => void;
  onTaskDelete?: (id: string) => void;
  onAddTask: (date: string) => void;
}

export function WeeklyView({ 
  tasks,
  currentDate,
  onDateChange,
  onDayClick,
  onTaskToggle,
  onTaskUpdate,
  onTaskDelete,
  onAddTask
}: WeeklyViewProps) {
  const weekStart = startOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekNumber = getWeek(currentDate);

  const getTasksForDate = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return tasks.filter(t => t.date === dateStr).sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority as keyof typeof priorityOrder] - 
             priorityOrder[b.priority as keyof typeof priorityOrder];
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="border-b bg-background px-6 py-4">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-medium">
              Week {weekNumber}
            </h2>
            <span className="text-sm text-muted-foreground font-mono">
              {format(weekStart, "MMM d")} - {format(addDays(weekStart, 6), "MMM d, yyyy")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDateChange(subWeeks(currentDate, 1))}
              data-testid="button-prev-week"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDateChange(new Date())}
              data-testid="button-this-week"
            >
              This Week
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDateChange(addWeeks(currentDate, 1))}
              data-testid="button-next-week"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="h-full max-w-[1400px] mx-auto px-6">
          <div className="grid grid-cols-7 gap-px bg-border h-full rounded-lg overflow-hidden my-6">
            {weekDays.map((day, i) => {
              const dayTasks = getTasksForDate(day);
              const isWeekend = i === 0 || i === 6;
              const today = isToday(day);
              const dateStr = format(day, "yyyy-MM-dd");
              
              return (
                <DayColumn
                  key={i}
                  date={dateStr}
                  day={day}
                  dayTasks={dayTasks}
                  isWeekend={isWeekend}
                  today={today}
                  onDayClick={onDayClick}
                  onTaskToggle={onTaskToggle}
                  onTaskUpdate={onTaskUpdate}
                  onTaskDelete={onTaskDelete}
                  onAddTask={onAddTask}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function DayColumn({
  date,
  day,
  dayTasks,
  isWeekend,
  today,
  onDayClick,
  onTaskToggle,
  onTaskUpdate,
  onTaskDelete,
  onAddTask
}: {
  date: string;
  day: Date;
  dayTasks: Task[];
  isWeekend: boolean;
  today: boolean;
  onDayClick: (date: Date) => void;
  onTaskToggle: (id: string, completed: boolean) => void;
  onTaskUpdate: (id: string, updates: Partial<Task>) => void;
  onTaskDelete?: (id: string) => void;
  onAddTask: (date: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: date,
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "bg-background flex flex-col h-full",
        isWeekend && "bg-muted/20",
        today && "bg-primary/5",
        isOver && "bg-primary/10 ring-2 ring-primary/30 ring-inset"
      )}
      data-testid={`week-column-${date}`}
    >
      <div
        className={cn(
          "border-b bg-background/95 backdrop-blur p-4 cursor-pointer shrink-0",
          today && "border-primary/30 bg-primary/5"
        )}
        onClick={() => onDayClick(day)}
      >
        <div className="text-sm font-medium text-muted-foreground mb-1">
          {format(day, "EEE")}
        </div>
        <div className={cn(
          "text-2xl font-medium",
          today && "text-primary"
        )}>
          {format(day, "d")}
        </div>
        <div className="text-xs text-muted-foreground mt-1 font-mono">
          {dayTasks.filter(t => !t.completed).length} tasks
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-2 min-h-0">
        {dayTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            variant="comfortable"
            onToggle={onTaskToggle}
            onUpdate={onTaskUpdate}
            onDelete={onTaskDelete}
          />
        ))}

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onAddTask(date)}
          className="w-full justify-start text-muted-foreground"
          data-testid={`button-add-task-${date}`}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add task
        </Button>
      </div>
    </div>
  );
}
