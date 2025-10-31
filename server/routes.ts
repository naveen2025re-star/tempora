import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, insertGoalSchema, insertAISuggestionSchema } from "@shared/schema";
import { parseNaturalLanguage, generateViewSuggestion, breakdownGoal } from "./ai";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/tasks", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      let tasks;
      if (startDate && endDate) {
        tasks = await storage.getTasksByDateRange(
          startDate as string,
          endDate as string
        );
      } else {
        tasks = await storage.getTasks();
      }
      
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const validatedData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedData);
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

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedTask = await storage.updateTask(id, updates);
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

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteTask(id);
      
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

  app.post("/api/tasks/parse", async (req, res) => {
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

  app.get("/api/goals", async (req, res) => {
    try {
      const { month } = req.query;
      
      let goals;
      if (month) {
        goals = await storage.getGoalsByMonth(month as string);
      } else {
        goals = await storage.getGoals();
      }
      
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      const validatedData = insertGoalSchema.parse(req.body);
      const goal = await storage.createGoal(validatedData);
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

  app.patch("/api/goals/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedGoal = await storage.updateGoal(id, updates);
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

  app.delete("/api/goals/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteGoal(id);
      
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

  app.post("/api/goals/breakdown", async (req, res) => {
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

  app.get("/api/suggestions", async (req, res) => {
    try {
      const { viewContext } = req.query;
      
      let suggestions;
      if (viewContext) {
        suggestions = await storage.getSuggestionsByView(viewContext as string);
      } else {
        suggestions = await storage.getSuggestions();
      }
      
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      res.status(500).json({ error: "Failed to fetch suggestions" });
    }
  });

  app.post("/api/suggestions/generate", async (req, res) => {
    try {
      const { viewContext, currentDate } = req.body;
      
      if (!viewContext || !currentDate) {
        res.status(400).json({ error: "Missing required fields: viewContext, currentDate" });
        return;
      }

      const tasks = await storage.getTasks();
      const suggestion = await generateViewSuggestion({
        viewContext,
        tasks,
        currentDate,
      });

      if (!suggestion) {
        res.status(204).send();
        return;
      }

      const created = await storage.createSuggestion({
        type: suggestion.type,
        content: suggestion.content,
        viewContext,
        metadata: null,
        accepted: null,
      });

      res.status(201).json(created);
    } catch (error) {
      console.error("Error generating suggestion:", error);
      res.status(500).json({ error: "Failed to generate suggestion" });
    }
  });

  app.patch("/api/suggestions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedSuggestion = await storage.updateSuggestion(id, updates);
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

  app.delete("/api/suggestions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteSuggestion(id);
      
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

  const httpServer = createServer(app);
  return httpServer;
}
