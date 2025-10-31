import { type Task, type InsertTask, type Goal, type InsertGoal, type AISuggestion, type InsertAISuggestion, type User, type InsertUser, type FocusSession, type InsertFocusSession, users, tasks, goals, aiSuggestions, focusSessions } from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  // User methods
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Task methods
  getTasks(userId: string): Promise<Task[]>;
  getTaskById(id: string, userId: string): Promise<Task | undefined>;
  getTasksByDateRange(userId: string, startDate: string, endDate: string): Promise<Task[]>;
  createTask(task: InsertTask, userId: string): Promise<Task>;
  updateTask(id: string, userId: string, updates: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: string, userId: string): Promise<boolean>;

  // Goal methods
  getGoals(userId: string): Promise<Goal[]>;
  getGoalById(id: string, userId: string): Promise<Goal | undefined>;
  getGoalsByMonth(userId: string, month: string): Promise<Goal[]>;
  createGoal(goal: InsertGoal, userId: string): Promise<Goal>;
  updateGoal(id: string, userId: string, updates: Partial<Goal>): Promise<Goal | undefined>;
  deleteGoal(id: string, userId: string): Promise<boolean>;

  // Suggestion methods
  getSuggestions(userId: string): Promise<AISuggestion[]>;
  getSuggestionById(id: string, userId: string): Promise<AISuggestion | undefined>;
  getSuggestionsByView(userId: string, viewContext: string): Promise<AISuggestion[]>;
  createSuggestion(suggestion: InsertAISuggestion, userId: string): Promise<AISuggestion>;
  updateSuggestion(id: string, userId: string, updates: Partial<AISuggestion>): Promise<AISuggestion | undefined>;
  deleteSuggestion(id: string, userId: string): Promise<boolean>;

  // Focus session methods
  getFocusSessions(userId: string): Promise<FocusSession[]>;
  getFocusSessionById(id: string, userId: string): Promise<FocusSession | undefined>;
  createFocusSession(session: InsertFocusSession, userId: string): Promise<FocusSession>;
  completeFocusSession(id: string, userId: string): Promise<FocusSession | undefined>;
}

export class DbStorage implements IStorage {
  // User methods
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const passwordHash = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db.insert(users).values({
      email: insertUser.email,
      passwordHash,
      name: insertUser.name,
    }).returning();
    return user;
  }

  // Task methods
  async getTasks(userId: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.userId, userId));
  }

  async getTaskById(id: string, userId: string): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(
      and(eq(tasks.id, id), eq(tasks.userId, userId))
    );
    return task;
  }

  async getTasksByDateRange(userId: string, startDate: string, endDate: string): Promise<Task[]> {
    return await db.select().from(tasks).where(
      and(
        eq(tasks.userId, userId),
        gte(tasks.date, startDate),
        lte(tasks.date, endDate)
      )
    );
  }

  async createTask(insertTask: InsertTask, userId: string): Promise<Task> {
    const [task] = await db.insert(tasks).values({
      ...insertTask,
      userId,
    }).returning();
    return task;
  }

  async updateTask(id: string, userId: string, updates: Partial<Task>): Promise<Task | undefined> {
    const [task] = await db.update(tasks)
      .set(updates)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .returning();
    return task;
  }

  async deleteTask(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Goal methods
  async getGoals(userId: string): Promise<Goal[]> {
    return await db.select().from(goals).where(eq(goals.userId, userId));
  }

  async getGoalById(id: string, userId: string): Promise<Goal | undefined> {
    const [goal] = await db.select().from(goals).where(
      and(eq(goals.id, id), eq(goals.userId, userId))
    );
    return goal;
  }

  async getGoalsByMonth(userId: string, month: string): Promise<Goal[]> {
    return await db.select().from(goals).where(
      and(eq(goals.userId, userId), eq(goals.month, month))
    );
  }

  async createGoal(insertGoal: InsertGoal, userId: string): Promise<Goal> {
    const [goal] = await db.insert(goals).values({
      ...insertGoal,
      userId,
    }).returning();
    return goal;
  }

  async updateGoal(id: string, userId: string, updates: Partial<Goal>): Promise<Goal | undefined> {
    const [goal] = await db.update(goals)
      .set(updates)
      .where(and(eq(goals.id, id), eq(goals.userId, userId)))
      .returning();
    return goal;
  }

  async deleteGoal(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(goals)
      .where(and(eq(goals.id, id), eq(goals.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Suggestion methods
  async getSuggestions(userId: string): Promise<AISuggestion[]> {
    return await db.select().from(aiSuggestions).where(eq(aiSuggestions.userId, userId));
  }

  async getSuggestionById(id: string, userId: string): Promise<AISuggestion | undefined> {
    const [suggestion] = await db.select().from(aiSuggestions).where(
      and(eq(aiSuggestions.id, id), eq(aiSuggestions.userId, userId))
    );
    return suggestion;
  }

  async getSuggestionsByView(userId: string, viewContext: string): Promise<AISuggestion[]> {
    return await db.select().from(aiSuggestions).where(
      and(eq(aiSuggestions.userId, userId), eq(aiSuggestions.viewContext, viewContext))
    );
  }

  async createSuggestion(insertSuggestion: InsertAISuggestion, userId: string): Promise<AISuggestion> {
    const [suggestion] = await db.insert(aiSuggestions).values({
      ...insertSuggestion,
      userId,
    }).returning();
    return suggestion;
  }

  async updateSuggestion(id: string, userId: string, updates: Partial<AISuggestion>): Promise<AISuggestion | undefined> {
    const [suggestion] = await db.update(aiSuggestions)
      .set(updates)
      .where(and(eq(aiSuggestions.id, id), eq(aiSuggestions.userId, userId)))
      .returning();
    return suggestion;
  }

  async deleteSuggestion(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(aiSuggestions)
      .where(and(eq(aiSuggestions.id, id), eq(aiSuggestions.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Focus session methods
  async getFocusSessions(userId: string): Promise<FocusSession[]> {
    return await db.select().from(focusSessions)
      .where(eq(focusSessions.userId, userId))
      .orderBy(desc(focusSessions.startedAt));
  }

  async getFocusSessionById(id: string, userId: string): Promise<FocusSession | undefined> {
    const [session] = await db.select().from(focusSessions).where(
      and(eq(focusSessions.id, id), eq(focusSessions.userId, userId))
    );
    return session;
  }

  async createFocusSession(insertSession: InsertFocusSession, userId: string): Promise<FocusSession> {
    const [session] = await db.insert(focusSessions).values({
      ...insertSession,
      userId,
    }).returning();
    return session;
  }

  async completeFocusSession(id: string, userId: string): Promise<FocusSession | undefined> {
    const [session] = await db.update(focusSessions)
      .set({ 
        completed: true, 
        completedAt: new Date() 
      })
      .where(and(eq(focusSessions.id, id), eq(focusSessions.userId, userId)))
      .returning();
    return session;
  }
}

export const storage = new DbStorage();
