import type { Task, Goal, AISuggestion, InsertTask, InsertGoal, ViewType } from "@shared/schema";
import { apiRequest } from "./queryClient";

export async function createTask(task: InsertTask): Promise<Task> {
  return await apiRequest("/api/tasks", {
    method: "POST",
    body: JSON.stringify(task),
  });
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<Task> {
  return await apiRequest(`/api/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function deleteTask(id: string): Promise<void> {
  await apiRequest(`/api/tasks/${id}`, {
    method: "DELETE",
  });
}

export async function parseTaskInput(input: string, viewContext: ViewType, currentDate: string): Promise<{
  title: string;
  date?: string;
  priority?: string;
  category?: string;
  timeEstimate?: number;
}> {
  return await apiRequest("/api/tasks/parse", {
    method: "POST",
    body: JSON.stringify({ input, viewContext, currentDate }),
  });
}

export async function createGoal(goal: InsertGoal): Promise<Goal> {
  return await apiRequest("/api/goals", {
    method: "POST",
    body: JSON.stringify(goal),
  });
}

export async function updateGoal(id: string, updates: Partial<Goal>): Promise<Goal> {
  return await apiRequest(`/api/goals/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function deleteGoal(id: string): Promise<void> {
  await apiRequest(`/api/goals/${id}`, {
    method: "DELETE",
  });
}

export async function breakdownGoal(goalTitle: string, targetDate?: string): Promise<{
  weeklyMilestones: string[];
  dailyTasks: string[];
}> {
  return await apiRequest("/api/goals/breakdown", {
    method: "POST",
    body: JSON.stringify({ goalTitle, targetDate }),
  });
}

export async function generateSuggestion(viewContext: ViewType, currentDate: string): Promise<AISuggestion | null> {
  try {
    return await apiRequest("/api/suggestions/generate", {
      method: "POST",
      body: JSON.stringify({ viewContext, currentDate }),
    });
  } catch (error) {
    console.error("Error generating suggestion:", error);
    return null;
  }
}

export async function updateSuggestion(id: string, updates: Partial<AISuggestion>): Promise<AISuggestion> {
  return await apiRequest(`/api/suggestions/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function deleteSuggestion(id: string): Promise<void> {
  await apiRequest(`/api/suggestions/${id}`, {
    method: "DELETE",
  });
}
