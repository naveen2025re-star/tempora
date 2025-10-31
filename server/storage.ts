import { type Task, type InsertTask, type Goal, type InsertGoal, type AISuggestion, type InsertAISuggestion } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getTasks(): Promise<Task[]>;
  getTaskById(id: string): Promise<Task | undefined>;
  getTasksByDateRange(startDate: string, endDate: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;

  getGoals(): Promise<Goal[]>;
  getGoalById(id: string): Promise<Goal | undefined>;
  getGoalsByMonth(month: string): Promise<Goal[]>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: string, updates: Partial<Goal>): Promise<Goal | undefined>;
  deleteGoal(id: string): Promise<boolean>;

  getSuggestions(): Promise<AISuggestion[]>;
  getSuggestionById(id: string): Promise<AISuggestion | undefined>;
  getSuggestionsByView(viewContext: string): Promise<AISuggestion[]>;
  createSuggestion(suggestion: InsertAISuggestion): Promise<AISuggestion>;
  updateSuggestion(id: string, updates: Partial<AISuggestion>): Promise<AISuggestion | undefined>;
  deleteSuggestion(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private tasks: Map<string, Task>;
  private goals: Map<string, Goal>;
  private suggestions: Map<string, AISuggestion>;

  constructor() {
    this.tasks = new Map();
    this.goals = new Map();
    this.suggestions = new Map();
  }

  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values());
  }

  async getTaskById(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async getTasksByDateRange(startDate: string, endDate: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(
      (task) => task.date >= startDate && task.date <= endDate
    );
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = { 
      ...insertTask, 
      id,
      createdAt: new Date()
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    
    const updatedTask = { ...task, ...updates };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }

  async getGoals(): Promise<Goal[]> {
    return Array.from(this.goals.values());
  }

  async getGoalById(id: string): Promise<Goal | undefined> {
    return this.goals.get(id);
  }

  async getGoalsByMonth(month: string): Promise<Goal[]> {
    return Array.from(this.goals.values()).filter(
      (goal) => goal.month === month
    );
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const id = randomUUID();
    const goal: Goal = { 
      ...insertGoal, 
      id,
      createdAt: new Date()
    };
    this.goals.set(id, goal);
    return goal;
  }

  async updateGoal(id: string, updates: Partial<Goal>): Promise<Goal | undefined> {
    const goal = this.goals.get(id);
    if (!goal) return undefined;
    
    const updatedGoal = { ...goal, ...updates };
    this.goals.set(id, updatedGoal);
    return updatedGoal;
  }

  async deleteGoal(id: string): Promise<boolean> {
    return this.goals.delete(id);
  }

  async getSuggestions(): Promise<AISuggestion[]> {
    return Array.from(this.suggestions.values());
  }

  async getSuggestionById(id: string): Promise<AISuggestion | undefined> {
    return this.suggestions.get(id);
  }

  async getSuggestionsByView(viewContext: string): Promise<AISuggestion[]> {
    return Array.from(this.suggestions.values()).filter(
      (suggestion) => suggestion.viewContext === viewContext
    );
  }

  async createSuggestion(insertSuggestion: InsertAISuggestion): Promise<AISuggestion> {
    const id = randomUUID();
    const suggestion: AISuggestion = { 
      ...insertSuggestion, 
      id,
      createdAt: new Date()
    };
    this.suggestions.set(id, suggestion);
    return suggestion;
  }

  async updateSuggestion(id: string, updates: Partial<AISuggestion>): Promise<AISuggestion | undefined> {
    const suggestion = this.suggestions.get(id);
    if (!suggestion) return undefined;
    
    const updatedSuggestion = { ...suggestion, ...updates };
    this.suggestions.set(id, updatedSuggestion);
    return updatedSuggestion;
  }

  async deleteSuggestion(id: string): Promise<boolean> {
    return this.suggestions.delete(id);
  }
}

export const storage = new MemStorage();
