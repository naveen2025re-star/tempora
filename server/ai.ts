import OpenAI from "openai";
import type { ViewType, AISuggestionType } from "@shared/schema";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
// Reference: blueprint:javascript_openai_ai_integrations
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

interface ParsedTask {
  title: string;
  date?: string;
  priority?: "low" | "medium" | "high";
  category?: string;
  timeEstimate?: number;
}

export async function parseNaturalLanguage(input: string, context: { viewContext: ViewType; currentDate: string }): Promise<ParsedTask> {
  try {
    const prompt = `Parse this task input into structured data. Current context: view=${context.viewContext}, date=${context.currentDate}.

Input: "${input}"

Extract:
- title (the main task description)
- date (YYYY-MM-DD format, relative to ${context.currentDate}. If "tomorrow", "next week", "end of month" etc, calculate the actual date)
- priority (low, medium, or high based on keywords like "urgent", "important", or default to medium)
- category (work, personal, errands, or health if mentioned)
- timeEstimate (estimated minutes if mentioned, like "30 min meeting" = 30)

Return ONLY valid JSON in this exact format:
{
  "title": "string",
  "date": "YYYY-MM-DD or null",
  "priority": "low|medium|high",
  "category": "work|personal|errands|health or null",
  "timeEstimate": number or null
}`;

    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 500,
    });

    const parsed = JSON.parse(response.choices[0]?.message?.content || "{}");
    
    return {
      title: parsed.title || input,
      date: parsed.date || context.currentDate,
      priority: parsed.priority || "medium",
      category: parsed.category || null,
      timeEstimate: parsed.timeEstimate || null,
    };
  } catch (error) {
    console.error("Error parsing natural language:", error);
    return {
      title: input,
      date: context.currentDate,
      priority: "medium",
    };
  }
}

export async function generateViewSuggestion(context: {
  viewContext: ViewType;
  tasks: any[];
  currentDate: string;
}): Promise<{ type: AISuggestionType; content: string } | null> {
  try {
    const tasksToday = context.tasks.filter(t => t.date === context.currentDate);
    const completed = tasksToday.filter(t => t.completed).length;
    const total = tasksToday.length;

    let promptContext = "";
    if (context.viewContext === "daily") {
      promptContext = `Generate a helpful morning brief or insight for today. User has ${total} tasks, ${completed} completed. Be encouraging, specific, and actionable. Suggest prioritization or time management if helpful.`;
    } else if (context.viewContext === "weekly") {
      promptContext = `Generate a helpful weekly planning insight. User has ${context.tasks.length} tasks this week. Suggest time blocking, task distribution, or patterns you notice. Be brief and actionable.`;
    } else {
      promptContext = `Generate a helpful monthly planning insight. User has ${context.tasks.length} tasks this month. Suggest goal setting, deadline management, or monthly themes. Be strategic and high-level.`;
    }

    const prompt = `${promptContext}

Return ONLY valid JSON in this format:
{
  "type": "morning_brief|pattern_insight|time_blocking",
  "content": "Your helpful, friendly suggestion in one or two sentences"
}`;

    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 300,
    });

    const parsed = JSON.parse(response.choices[0]?.message?.content || "{}");
    
    // Ensure content is not null or empty
    if (!parsed.content || parsed.content.trim() === "") {
      console.log("AI returned empty content, skipping suggestion creation");
      return null;
    }
    
    return {
      type: parsed.type || "pattern_insight",
      content: parsed.content,
    };
  } catch (error) {
    console.error("Error generating suggestion:", error);
    return null;
  }
}

export async function breakdownGoal(goalTitle: string, targetDate?: string): Promise<{ weeklyMilestones: string[]; dailyTasks: string[] }> {
  try {
    const prompt = `Break down this monthly goal into actionable weekly milestones and daily tasks.

Goal: "${goalTitle}"
${targetDate ? `Target date: ${targetDate}` : ""}

Return ONLY valid JSON in this format:
{
  "weeklyMilestones": ["week 1 milestone", "week 2 milestone", "week 3 milestone", "week 4 milestone"],
  "dailyTasks": ["daily task 1", "daily task 2", "daily task 3", "daily task 4", "daily task 5"]
}`;

    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 800,
    });

    const parsed = JSON.parse(response.choices[0]?.message?.content || "{}");
    
    return {
      weeklyMilestones: parsed.weeklyMilestones || [],
      dailyTasks: parsed.dailyTasks || [],
    };
  } catch (error) {
    console.error("Error breaking down goal:", error);
    return { weeklyMilestones: [], dailyTasks: [] };
  }
}
