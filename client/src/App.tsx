import { useState, useEffect } from "react";
import { QueryClientProvider, useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { NavigationBar } from "./components/NavigationBar";
import { MonthlyView } from "./components/MonthlyView";
import { WeeklyView } from "./components/WeeklyView";
import { DailyView } from "./components/DailyView";
import { FocusMode } from "./components/FocusMode";
import AuthPage from "./pages/auth";
import type { ViewType, Task, Goal, AISuggestion, User } from "@shared/schema";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import * as api from "./lib/api";
import { 
  DndContext, 
  DragEndEvent, 
  DragStartEvent,
  DragOverlay,
  PointerSensor, 
  useSensor, 
  useSensors,
  rectIntersection
} from "@dnd-kit/core";
import { Button } from "@/components/ui/button";
import { Focus } from "lucide-react";

function PlannerApp() {
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentView, setCurrentView] = useState<ViewType>("weekly");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [showFocusMode, setShowFocusMode] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await apiRequest("/api/auth/me");
        setUser(response.user);
      } catch (error) {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };
    checkAuth();
  }, []);

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: goals = [], isLoading: goalsLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: suggestions = [], isLoading: suggestionsLoading } = useQuery<AISuggestion[]>({
    queryKey: ["/api/suggestions"],
  });

  const createTaskMutation = useMutation({
    mutationFn: api.createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Task> }) =>
      api.updateTask(id, updates),
    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/tasks"] });
      const previousTasks = queryClient.getQueryData<Task[]>(["/api/tasks"]);
      
      queryClient.setQueryData<Task[]>(["/api/tasks"], (old = []) =>
        old.map(t => t.id === id ? { ...t, ...updates } : t)
      );
      
      return { previousTasks };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(["/api/tasks"], context.previousTasks);
      }
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: api.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task deleted",
        description: "The task has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const createGoalMutation = useMutation({
    mutationFn: api.createGoal,
    onMutate: async (newGoal) => {
      await queryClient.cancelQueries({ queryKey: ["/api/goals"] });
      const previousGoals = queryClient.getQueryData<Goal[]>(["/api/goals"]);
      
      queryClient.setQueryData<Goal[]>(["/api/goals"], (old = []) => [
        ...old,
        { ...newGoal, id: "temp-" + Date.now(), createdAt: new Date() } as Goal
      ]);
      
      return { previousGoals };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousGoals) {
        queryClient.setQueryData(["/api/goals"], context.previousGoals);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
    },
  });

  const updateSuggestionMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) =>
      api.updateSuggestion(id, updates),
    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/suggestions"] });
      const previousSuggestions = queryClient.getQueryData<AISuggestion[]>(["/api/suggestions"]);
      
      queryClient.setQueryData<AISuggestion[]>(["/api/suggestions"], (old = []) =>
        old.map(s => s.id === id ? { ...s, ...updates } : s)
      );
      
      return { previousSuggestions };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousSuggestions) {
        queryClient.setQueryData(["/api/suggestions"], context.previousSuggestions);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
    },
  });

  const deleteSuggestionMutation = useMutation({
    mutationFn: api.deleteSuggestion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
    },
  });

  const generateSuggestionMutation = useMutation({
    mutationFn: ({ viewContext, currentDate }: { viewContext: ViewType; currentDate: string }) =>
      api.generateSuggestion(viewContext, currentDate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
    },
  });

  const getBreadcrumbs = (): string[] => {
    const monthName = format(currentDate, "MMMM");
    const weekNum = Math.ceil(currentDate.getDate() / 7);
    const dayName = format(currentDate, "EEEE, MMM d");

    if (currentView === "monthly") return [monthName];
    if (currentView === "weekly") return [monthName, `Week ${weekNum}`];
    return [monthName, `Week ${weekNum}`, dayName];
  };

  const handleViewChange = (newView: ViewType) => {
    if (newView === currentView) return;
    
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentView(newView);
      setTimeout(() => setIsTransitioning(false), 50);
    }, 150);
  };

  const handleQuickAdd = async (text: string) => {
    try {
      const parsed = await api.parseTaskInput(
        text,
        currentView,
        format(currentDate, "yyyy-MM-dd")
      );

      await createTaskMutation.mutateAsync({
        title: parsed.title,
        description: null,
        completed: false,
        date: parsed.date || format(currentDate, "yyyy-MM-dd"),
        priority: (parsed.priority as any) || "medium",
        category: parsed.category || null,
        timeEstimate: parsed.timeEstimate || null,
        tags: null,
      });

      toast({
        title: "Task created",
        description: parsed.title,
      });
    } catch (error) {
      console.error("Error creating task:", error);
    }
  };

  const handleTaskToggle = (id: string, completed: boolean) => {
    updateTaskMutation.mutate({ id, updates: { completed } });
  };

  const handleTaskUpdate = (id: string, updates: Partial<Task>) => {
    updateTaskMutation.mutate({ id, updates });
  };

  const handleTaskDelete = (id: string) => {
    deleteTaskMutation.mutate(id);
  };

  const handleDayClick = (date: Date) => {
    setCurrentDate(date);
    handleViewChange("daily");
  };

  const handleAddTask = async (date: string) => {
    await createTaskMutation.mutateAsync({
      title: "New task",
      description: null,
      completed: false,
      date,
      priority: "medium",
      category: null,
      timeEstimate: null,
      tags: null,
    });
  };

  const handleAddGoal = async () => {
    await createGoalMutation.mutateAsync({
      title: "New monthly goal",
      description: null,
      month: format(currentDate, "yyyy-MM"),
      progress: 0,
      targetDate: null,
    });
  };

  const handleAcceptSuggestion = (id: string) => {
    updateSuggestionMutation.mutate({ id, updates: { accepted: true } });
  };

  const handleDismissSuggestion = (id: string) => {
    deleteSuggestionMutation.mutate(id);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = (event.active.data.current as any)?.task as Task | undefined;
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    
    if (!over || active.id === over.id) return;

    const task = (active.data.current as any)?.task as Task | undefined;
    const newDate = over.id as string;

    if (task && newDate && task.date !== newDate) {
      updateTaskMutation.mutate({ 
        id: task.id, 
        updates: { date: newDate } 
      });

      toast({
        title: "Task moved",
        description: `Moved to ${format(new Date(newDate), "MMM d")}`,
      });
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      setUser(null);
      queryClient.clear();
      toast({
        title: "Logged out",
        description: "You've been successfully logged out.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const isLoading = tasksLoading || goalsLoading || suggestionsLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading Tempora...</p>
        </div>
      </div>
    );
  }

  return (
    <DndContext 
      sensors={sensors} 
      collisionDetection={rectIntersection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="min-h-screen bg-background text-foreground">
        <NavigationBar
          currentView={currentView}
          onViewChange={handleViewChange}
          onQuickAdd={handleQuickAdd}
          breadcrumbs={getBreadcrumbs()}
          user={user}
          onLogout={handleLogout}
        />
        
        <Button
          onClick={() => setShowFocusMode(true)}
          className="fixed bottom-8 right-8 rounded-full w-14 h-14 shadow-lg z-40"
          size="icon"
          data-testid="button-open-focus"
        >
          <Focus className="w-6 h-6" />
        </Button>

        <div
          className={cn(
            "transition-opacity duration-300",
            isTransitioning && "opacity-0 scale-95"
          )}
        >
          {currentView === "monthly" && (
            <MonthlyView
              tasks={tasks}
              goals={goals}
              currentDate={currentDate}
              onDateChange={setCurrentDate}
              onDayClick={handleDayClick}
              onAddGoal={handleAddGoal}
              onTaskToggle={handleTaskToggle}
              onTaskUpdate={handleTaskUpdate}
              onTaskDelete={handleTaskDelete}
            />
          )}

          {currentView === "weekly" && (
            <WeeklyView
              tasks={tasks}
              currentDate={currentDate}
              onDateChange={setCurrentDate}
              onDayClick={handleDayClick}
              onTaskToggle={handleTaskToggle}
              onTaskUpdate={handleTaskUpdate}
              onTaskDelete={handleTaskDelete}
              onAddTask={handleAddTask}
            />
          )}

          {currentView === "daily" && (
            <DailyView
              tasks={tasks}
              suggestions={suggestions}
              currentDate={currentDate}
              onDateChange={setCurrentDate}
              onTaskToggle={handleTaskToggle}
              onTaskUpdate={handleTaskUpdate}
              onTaskDelete={handleTaskDelete}
              onAcceptSuggestion={handleAcceptSuggestion}
              onDismissSuggestion={handleDismissSuggestion}
            />
          )}
        </div>
      </div>
      
      <DragOverlay>
        {activeTask ? (
          <div className="bg-card border rounded-md p-3 shadow-lg opacity-90">
            <div className="font-medium">{activeTask.title}</div>
          </div>
        ) : null}
      </DragOverlay>
      
      {showFocusMode && (
        <FocusMode
          onClose={() => setShowFocusMode(false)}
          tasks={tasks}
        />
      )}
    </DndContext>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <PlannerApp />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
