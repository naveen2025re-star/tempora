import { type Task, type Goal } from "@shared/schema";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskCard } from "./TaskCard";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  getDay, 
  isSameDay, 
  isToday,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek
} from "date-fns";

interface MonthlyViewProps {
  tasks: Task[];
  goals: Goal[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onDayClick: (date: Date) => void;
  onAddGoal: () => void;
  onTaskToggle?: (id: string, completed: boolean) => void;
  onTaskUpdate?: (id: string, updates: Partial<Task>) => void;
  onTaskDelete?: (id: string) => void;
}

export function MonthlyView({ 
  tasks, 
  goals, 
  currentDate,
  onDateChange,
  onDayClick,
  onAddGoal,
  onTaskToggle,
  onTaskUpdate,
  onTaskDelete
}: MonthlyViewProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getTasksForDate = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return tasks.filter(t => t.date === dateStr);
  };

  const currentMonthGoals = goals.filter(g => g.month === format(currentDate, "yyyy-MM"));

  return (
    <div className="flex gap-6 h-[calc(100vh-4rem)] p-6 max-w-[1400px] mx-auto overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex items-center justify-between mb-6 shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-medium font-mono">
              {format(currentDate, "MMMM yyyy")}
            </h2>
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onDateChange(subMonths(currentDate, 1))}
                data-testid="button-prev-month"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onDateChange(addMonths(currentDate, 1))}
                data-testid="button-next-month"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDateChange(new Date())}
                className="ml-2"
                data-testid="button-today"
              >
                Today
              </Button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto min-h-0">
          <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden min-h-full">
            {weekDays.map((day) => (
              <div
                key={day}
                className="bg-muted px-2 py-3 text-center text-sm font-medium text-muted-foreground sticky top-0 z-10"
              >
                {day}
              </div>
            ))}
            
            {days.map((day, i) => {
              const dayTasks = getTasksForDate(day);
              const isCurrentMonth = day.getMonth() === currentDate.getMonth();
              const isWeekend = getDay(day) === 0 || getDay(day) === 6;
              const dateStr = format(day, "yyyy-MM-dd");
              
              return (
                <MonthlyDayCell
                  key={i}
                  day={day}
                  dateStr={dateStr}
                  dayTasks={dayTasks}
                  isCurrentMonth={isCurrentMonth}
                  isWeekend={isWeekend}
                  onDayClick={onDayClick}
                  onTaskToggle={onTaskToggle}
                  onTaskUpdate={onTaskUpdate}
                  onTaskDelete={onTaskDelete}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-80 flex flex-col gap-4 overflow-hidden">
        <div className="flex items-center justify-between shrink-0">
          <h3 className="text-lg font-medium">Monthly Goals</h3>
          <Button
            size="sm"
            variant="ghost"
            onClick={onAddGoal}
            data-testid="button-add-goal"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0">
          <div className="flex flex-col gap-3 pb-4">
            {currentMonthGoals.length === 0 ? (
              <div className="text-sm text-muted-foreground italic text-center py-8">
                No goals for this month yet.
                <br />
                Add your first monthly goal!
              </div>
            ) : (
              currentMonthGoals.map((goal) => (
                <div
                  key={goal.id}
                  className="p-4 rounded-lg border bg-card"
                  data-testid={`goal-card-${goal.id}`}
                >
                  <h4 className="font-medium mb-2">{goal.title}</h4>
                  {goal.description && (
                    <p className="text-sm text-muted-foreground mb-3">
                      {goal.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">
                      {goal.progress}%
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="shrink-0 pt-4 border-t">
          <div className="text-xs text-muted-foreground space-y-1">
            <div>Total tasks: {tasks.length}</div>
            <div>Completed: {tasks.filter(t => t.completed).length}</div>
            <div>Goals: {currentMonthGoals.length}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MonthlyDayCell({
  day,
  dateStr,
  dayTasks,
  isCurrentMonth,
  isWeekend,
  onDayClick,
  onTaskToggle,
  onTaskUpdate,
  onTaskDelete
}: {
  day: Date;
  dateStr: string;
  dayTasks: Task[];
  isCurrentMonth: boolean;
  isWeekend: boolean;
  onDayClick: (day: Date) => void;
  onTaskToggle?: (id: string, completed: boolean) => void;
  onTaskUpdate?: (id: string, updates: Partial<Task>) => void;
  onTaskDelete?: (id: string) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { setNodeRef, isOver } = useDroppable({
    id: dateStr,
  });

  return (
    <div
      ref={setNodeRef}
      onClick={() => onDayClick(day)}
      className={cn(
        "bg-background p-2 min-h-[120px] cursor-pointer transition-all duration-100",
        "hover:bg-accent hover:scale-[1.02] hover-elevate",
        !isCurrentMonth && "opacity-40",
        isToday(day) && "ring-2 ring-primary ring-inset",
        isWeekend && "bg-muted/30",
        isOver && "bg-primary/10 ring-2 ring-primary/30 ring-inset"
      )}
      data-testid={`day-cell-${dateStr}`}
    >
      <div className="flex flex-col h-full min-h-0">
        <div 
          className={cn(
            "text-sm font-medium mb-2 cursor-pointer flex items-center justify-between shrink-0",
            isToday(day) && "text-primary font-semibold"
          )}
          onClick={(e) => {
            e.stopPropagation();
            if (dayTasks.length > 0) {
              setIsExpanded(!isExpanded);
            }
          }}
        >
          <span>{format(day, "d")}</span>
          {dayTasks.length > 0 && (
            <span className="text-xs text-muted-foreground font-mono">
              {dayTasks.filter(t => !t.completed).length}
            </span>
          )}
        </div>
        
        <div className="flex flex-col gap-1 flex-1 overflow-hidden min-h-0">
          {!isExpanded ? (
            <>
              {dayTasks.slice(0, 2).map((task) => (
                <div
                  key={task.id}
                  className={cn(
                    "text-xs truncate px-1.5 py-0.5 rounded cursor-pointer hover:bg-accent",
                    task.completed ? "bg-muted/50 line-through text-muted-foreground" : "bg-primary/10 text-primary"
                  )}
                  title={task.title}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsExpanded(true);
                  }}
                >
                  {task.title}
                </div>
              ))}
              {dayTasks.length > 2 && (
                <div 
                  className="text-xs text-muted-foreground px-1.5 cursor-pointer hover:underline"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsExpanded(true);
                  }}
                >
                  +{dayTasks.length - 2} more
                </div>
              )}
            </>
          ) : (
            <div className="space-y-1 overflow-y-auto overflow-x-hidden min-h-0">
              {dayTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  variant="compact"
                  onToggle={onTaskToggle}
                  onUpdate={onTaskUpdate}
                  onDelete={onTaskDelete}
                  draggable={true}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
