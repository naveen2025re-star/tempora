import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, insertGoalSchema, insertAISuggestionSchema, insertFocusSessionSchema } from "@shared/schema";
import { parseNaturalLanguage, generateViewSuggestion, breakdownGoal } from "./ai";
import { z } from "zod";
import { requireAuth } from "./auth";
import authRoutes from "./authRoutes";
import type { User } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes (no auth required)
  app.use(authRoutes);

  // Protected routes (require authentication)
  app.get("/api/tasks", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { startDate, endDate } = req.query;
      
      let tasks;
      if (startDate && endDate) {
        tasks = await storage.getTasksByDateRange(
          userId,
          startDate as string,
          endDate as string
        );
      } else {
        tasks = await storage.getTasks(userId);
      }
      
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const validatedData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedData, userId);
      res.status(201).json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid task data", details: error.errors });
      } else {
        console.error("Error creating task:", error);
        res.status(500).json({ error: "Failed to create task" });
      }
    }
  });

  app.patch("/api/tasks/:id", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { id } = req.params;
      const updates = req.body;
      
      const updatedTask = await storage.updateTask(id, userId, updates);
      if (!updatedTask) {
        res.status(404).json({ error: "Task not found" });
        return;
      }
      
      res.json(updatedTask);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { id } = req.params;
      const deleted = await storage.deleteTask(id, userId);
      
      if (!deleted) {
        res.status(404).json({ error: "Task not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  app.post("/api/tasks/parse", requireAuth, async (req, res) => {
    try {
      const { input, viewContext, currentDate } = req.body;
      
      if (!input || !viewContext || !currentDate) {
        res.status(400).json({ error: "Missing required fields: input, viewContext, currentDate" });
        return;
      }

      const parsed = await parseNaturalLanguage(input, { viewContext, currentDate });
      res.json(parsed);
    } catch (error) {
      console.error("Error parsing natural language:", error);
      res.status(500).json({ error: "Failed to parse input" });
    }
  });

  app.get("/api/goals", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { month } = req.query;
      
      let goals;
      if (month) {
        goals = await storage.getGoalsByMonth(userId, month as string);
      } else {
        goals = await storage.getGoals(userId);
      }
      
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const validatedData = insertGoalSchema.parse(req.body);
      const goal = await storage.createGoal(validatedData, userId);
      res.status(201).json(goal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid goal data", details: error.errors });
      } else {
        console.error("Error creating goal:", error);
        res.status(500).json({ error: "Failed to create goal" });
      }
    }
  });

  app.patch("/api/goals/:id", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { id } = req.params;
      const updates = req.body;
      
      const updatedGoal = await storage.updateGoal(id, userId, updates);
      if (!updatedGoal) {
        res.status(404).json({ error: "Goal not found" });
        return;
      }
      
      res.json(updatedGoal);
    } catch (error) {
      console.error("Error updating goal:", error);
      res.status(500).json({ error: "Failed to update goal" });
    }
  });

  app.delete("/api/goals/:id", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { id } = req.params;
      const deleted = await storage.deleteGoal(id, userId);
      
      if (!deleted) {
        res.status(404).json({ error: "Goal not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting goal:", error);
      res.status(500).json({ error: "Failed to delete goal" });
    }
  });

  app.post("/api/goals/breakdown", requireAuth, async (req, res) => {
    try {
      const { goalTitle, targetDate } = req.body;
      
      if (!goalTitle) {
        res.status(400).json({ error: "Missing required field: goalTitle" });
        return;
      }

      const breakdown = await breakdownGoal(goalTitle, targetDate);
      res.json(breakdown);
    } catch (error) {
      console.error("Error breaking down goal:", error);
      res.status(500).json({ error: "Failed to breakdown goal" });
    }
  });

  app.get("/api/suggestions", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { viewContext } = req.query;
      
      let suggestions;
      if (viewContext) {
        suggestions = await storage.getSuggestionsByView(userId, viewContext as string);
      } else {
        suggestions = await storage.getSuggestions(userId);
      }
      
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      res.status(500).json({ error: "Failed to fetch suggestions" });
    }
  });

  app.post("/api/suggestions/generate", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { viewContext, currentDate } = req.body;
      
      if (!viewContext || !currentDate) {
        res.status(400).json({ error: "Missing required fields: viewContext, currentDate" });
        return;
      }

      const tasks = await storage.getTasks(userId);
      const suggestion = await generateViewSuggestion({
        viewContext,
        tasks,
        currentDate,
      });

      if (!suggestion || !suggestion.content) {
        res.status(204).send();
        return;
      }

      const created = await storage.createSuggestion({
        type: suggestion.type,
        content: suggestion.content,
        viewContext,
        metadata: null,
        accepted: null,
      }, userId);

      res.status(201).json(created);
    } catch (error) {
      console.error("Error generating suggestion:", error);
      res.status(500).json({ error: "Failed to generate suggestion" });
    }
  });

  app.patch("/api/suggestions/:id", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { id } = req.params;
      const updates = req.body;
      
      const updatedSuggestion = await storage.updateSuggestion(id, userId, updates);
      if (!updatedSuggestion) {
        res.status(404).json({ error: "Suggestion not found" });
        return;
      }
      
      res.json(updatedSuggestion);
    } catch (error) {
      console.error("Error updating suggestion:", error);
      res.status(500).json({ error: "Failed to update suggestion" });
    }
  });

  app.delete("/api/suggestions/:id", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { id } = req.params;
      const deleted = await storage.deleteSuggestion(id, userId);
      
      if (!deleted) {
        res.status(404).json({ error: "Suggestion not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting suggestion:", error);
      res.status(500).json({ error: "Failed to delete suggestion" });
    }
  });

  app.get("/api/focus-sessions", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const sessions = await storage.getFocusSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching focus sessions:", error);
      res.status(500).json({ error: "Failed to fetch focus sessions" });
    }
  });

  app.post("/api/focus-sessions", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const validatedData = insertFocusSessionSchema.parse(req.body);
      const session = await storage.createFocusSession(validatedData, userId);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid focus session data", details: error.errors });
      } else {
        console.error("Error creating focus session:", error);
        res.status(500).json({ error: "Failed to create focus session" });
      }
    }
  });

  app.patch("/api/focus-sessions/:id/complete", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as User).id;
      const { id } = req.params;
      
      const completedSession = await storage.completeFocusSession(id, userId);
      if (!completedSession) {
        res.status(404).json({ error: "Focus session not found" });
        return;
      }
      
      res.json(completedSession);
    } catch (error) {
      console.error("Error completing focus session:", error);
      res.status(500).json({ error: "Failed to complete focus session" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
