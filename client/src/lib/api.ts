import type { Task, Goal, AISuggestion, InsertTask, InsertGoal, ViewType } from "@shared/schema";
import { apiRequest } from "./queryClient";

export async function createTask(task: InsertTask): Promise<Task> {
  const res = await apiRequest("POST", "/api/tasks", task);
  return res.json();
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<Task> {
  const res = await apiRequest("PATCH", `/api/tasks/${id}`, updates);
  return res.json();
}

export async function deleteTask(id: string): Promise<void> {
  await apiRequest("DELETE", `/api/tasks/${id}`);
}

export async function parseTaskInput(input: string, viewContext: ViewType, currentDate: string): Promise<{
  title: string;
  date?: string;
  priority?: string;
  category?: string;
  timeEstimate?: number;
}> {
  const res = await apiRequest("POST", "/api/tasks/parse", { input, viewContext, currentDate });
  return res.json();
}

export async function createGoal(goal: InsertGoal): Promise<Goal> {
  const res = await apiRequest("POST", "/api/goals", goal);
  return res.json();
}

export async function updateGoal(id: string, updates: Partial<Goal>): Promise<Goal> {
  const res = await apiRequest("PATCH", `/api/goals/${id}`, updates);
  return res.json();
}

export async function deleteGoal(id: string): Promise<void> {
  await apiRequest("DELETE", `/api/goals/${id}`);
}

export async function breakdownGoal(goalTitle: string, targetDate?: string): Promise<{
  weeklyMilestones: string[];
  dailyTasks: string[];
}> {
  const res = await apiRequest("POST", "/api/goals/breakdown", { goalTitle, targetDate });
  return res.json();
}

export async function generateSuggestion(viewContext: ViewType, currentDate: string): Promise<AISuggestion | null> {
  try {
    const res = await apiRequest("POST", "/api/suggestions/generate", { viewContext, currentDate });
    return res.json();
  } catch (error) {
    console.error("Error generating suggestion:", error);
    return null;
  }
}

export async function updateSuggestion(id: string, updates: Partial<AISuggestion>): Promise<AISuggestion> {
  const res = await apiRequest("PATCH", `/api/suggestions/${id}`, updates);
  return res.json();
}

export async function deleteSuggestion(id: string): Promise<void> {
  await apiRequest("DELETE", `/api/suggestions/${id}`);
}
