import OpenAI from "openai";
import type { ViewType, AISuggestionType } from "@shared/schema";
import { addDays, parseISO, differenceInDays, format, startOfWeek, endOfWeek } from "date-fns";

// Check if AI is configured - support both Replit AI Integrations and direct OpenAI API key
const AI_ENABLED = !!(
  process.env.OPENAI_API_KEY || 
  (process.env.AI_INTEGRATIONS_OPENAI_BASE_URL && process.env.AI_INTEGRATIONS_OPENAI_API_KEY)
);

const openai = AI_ENABLED ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.OPENAI_API_KEY ? undefined : process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
}) : null;

interface ParsedTask {
  title: string;
  date?: string;
  priority?: "low" | "medium" | "high";
  category?: string;
  timeEstimate?: number;
}

// Local intelligent parsing (works without AI)
function localParseTask(input: string, currentDate: string): ParsedTask {
  const lowerInput = input.toLowerCase();
  
  // Detect priority
  let priority: "low" | "medium" | "high" = "medium";
  if (lowerInput.includes("urgent") || lowerInput.includes("asap") || lowerInput.includes("important") || lowerInput.includes("critical")) {
    priority = "high";
  } else if (lowerInput.includes("someday") || lowerInput.includes("maybe") || lowerInput.includes("low priority")) {
    priority = "low";
  }
  
  // Detect category
  let category: string | null = null;
  if (lowerInput.includes("work") || lowerInput.includes("meeting") || lowerInput.includes("call") || lowerInput.includes("email")) {
    category = "work";
  } else if (lowerInput.includes("personal") || lowerInput.includes("home")) {
    category = "personal";
  } else if (lowerInput.includes("errand") || lowerInput.includes("buy") || lowerInput.includes("shopping") || lowerInput.includes("pickup")) {
    category = "errands";
  } else if (lowerInput.includes("health") || lowerInput.includes("gym") || lowerInput.includes("doctor") || lowerInput.includes("workout")) {
    category = "health";
  }
  
  // Detect time estimate
  let timeEstimate: number | null = null;
  const timeMatch = lowerInput.match(/(\d+)\s*(min|mins|minute|minutes|hr|hrs|hour|hours)/);
  if (timeMatch) {
    const value = parseInt(timeMatch[1]);
    const unit = timeMatch[2];
    timeEstimate = unit.startsWith("h") ? value * 60 : value;
  }
  
  // Detect date
  let date = currentDate;
  const currentDateObj = parseISO(currentDate);
  
  if (lowerInput.includes("tomorrow")) {
    date = format(addDays(currentDateObj, 1), "yyyy-MM-dd");
  } else if (lowerInput.includes("next week")) {
    date = format(addDays(currentDateObj, 7), "yyyy-MM-dd");
  } else if (lowerInput.includes("in 2 days") || lowerInput.includes("day after tomorrow")) {
    date = format(addDays(currentDateObj, 2), "yyyy-MM-dd");
  } else if (lowerInput.includes("in 3 days")) {
    date = format(addDays(currentDateObj, 3), "yyyy-MM-dd");
  }
  
  // Clean up title by removing detected keywords
  let title = input
    .replace(/\b(urgent|asap|important|critical|low priority|someday|maybe)\b/gi, "")
    .replace(/\b(work|personal|errand|health|gym|doctor)\b/gi, "")
    .replace(/\d+\s*(min|mins|minute|minutes|hr|hrs|hour|hours)/gi, "")
    .replace(/\b(tomorrow|next week|in \d+ days?|day after tomorrow)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  
  if (!title) title = input; // Fallback to original if we removed everything
  
  return { title, date, priority, category: category || undefined, timeEstimate: timeEstimate || undefined };
}

export async function parseNaturalLanguage(input: string, context: { viewContext: ViewType; currentDate: string }): Promise<ParsedTask> {
  // Always use local parsing first as fallback
  const localResult = localParseTask(input, context.currentDate);
  
  // If AI is not enabled, return local result
  if (!AI_ENABLED || !openai) {
    return localResult;
  }
  
  try {
    const prompt = `Parse this task input into structured data. Current context: view=${context.viewContext}, date=${context.currentDate}.

Input: "${input}"

Extract and be smart about:
- title (clean task description, remove filler words)
- date (YYYY-MM-DD format, calculate relative dates: "tomorrow" = ${format(addDays(parseISO(context.currentDate), 1), "yyyy-MM-dd")}, "next week" = ${format(addDays(parseISO(context.currentDate), 7), "yyyy-MM-dd")}, etc.)
- priority (high for urgent/important/asap/critical, low for someday/maybe, medium otherwise)
- category (work/personal/errands/health based on context)
- timeEstimate (extract minutes: "1hr" = 60, "30min" = 30)

Return ONLY valid JSON:
{
  "title": "string",
  "date": "YYYY-MM-DD or null",
  "priority": "low|medium|high",
  "category": "work|personal|errands|health or null",
  "timeEstimate": number or null
}`;

    // Use gpt-4o-mini for better compatibility with user's own API key, or gpt-5 with Replit AI Integrations
    const model = process.env.OPENAI_API_KEY ? "gpt-4o-mini" : "gpt-5";
    const response = await openai.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 500,
    });

    const parsed = JSON.parse(response.choices[0]?.message?.content || "{}");
    
    return {
      title: parsed.title || localResult.title,
      date: parsed.date || localResult.date,
      priority: parsed.priority || localResult.priority,
      category: parsed.category || localResult.category,
      timeEstimate: parsed.timeEstimate || localResult.timeEstimate,
    };
  } catch (error) {
    console.error("Error parsing natural language with AI, using local parsing:", error);
    return localResult;
  }
}

// Local intelligence for generating insights (works without AI)
function generateLocalSuggestion(context: {
  viewContext: ViewType;
  tasks: any[];
  currentDate: string;
}): { type: AISuggestionType; content: string } | null {
  const tasksToday = context.tasks.filter(t => t.date === context.currentDate);
  const completed = tasksToday.filter(t => t.completed).length;
  const total = tasksToday.length;
  const highPriority = tasksToday.filter(t => t.priority === "high" && !t.completed).length;
  
  // Daily view suggestions
  if (context.viewContext === "daily") {
    if (total === 0) {
      return {
        type: "morning_brief",
        content: "You have a clear schedule today! Consider planning ahead for tomorrow or tackling a goal you've been putting off."
      };
    }
    if (completed === total) {
      return {
        type: "pattern_insight",
        content: `Amazing work! You've completed all ${total} tasks for today. Take a moment to celebrate your productivity!`
      };
    }
    if (highPriority > 0) {
      return {
        type: "morning_brief",
        content: `You have ${highPriority} high-priority task${highPriority > 1 ? 's' : ''} today. Consider tackling those first thing!`
      };
    }
    const remaining = total - completed;
    return {
      type: "morning_brief",
      content: `You have ${remaining} task${remaining > 1 ? 's' : ''} remaining today. Stay focused and you'll get through them!`
    };
  }
  
  // Weekly view suggestions
  if (context.viewContext === "weekly") {
    const totalTasks = context.tasks.length;
    const completedTasks = context.tasks.filter(t => t.completed).length;
    const weekProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    if (weekProgress === 100) {
      return {
        type: "pattern_insight",
        content: "Incredible! You've completed all tasks this week. You're on fire! 🔥"
      };
    }
    if (weekProgress > 70) {
      return {
        type: "pattern_insight",
        content: `Great progress! You're ${weekProgress}% through this week's tasks. Keep up the momentum!`
      };
    }
    
    // Check for workload imbalance
    const tasksByDay = new Map<string, number>();
    context.tasks.forEach(t => {
      if (!t.completed) {
        tasksByDay.set(t.date, (tasksByDay.get(t.date) || 0) + 1);
      }
    });
    const maxDay = Math.max(...Array.from(tasksByDay.values()), 0);
    if (maxDay > 5) {
      return {
        type: "time_blocking",
        content: "Some days look overloaded. Consider redistributing tasks across the week for better balance."
      };
    }
    
    return {
      type: "time_blocking",
      content: `You have ${totalTasks - completedTasks} tasks to complete this week. Break them into daily chunks for better focus.`
    };
  }
  
  // Monthly view suggestions
  const totalMonthly = context.tasks.length;
  const completedMonthly = context.tasks.filter(t => t.completed).length;
  const monthProgress = totalMonthly > 0 ? Math.round((completedMonthly / totalMonthly) * 100) : 0;
  
  if (monthProgress >= 50) {
    return {
      type: "pattern_insight",
      content: `You're ${monthProgress}% through this month's tasks. Excellent progress on your goals!`
    };
  }
  
  return {
    type: "pattern_insight",
    content: `${totalMonthly} tasks planned this month. Break them down into weekly milestones for steady progress.`
  };
}

export async function generateViewSuggestion(context: {
  viewContext: ViewType;
  tasks: any[];
  currentDate: string;
}): Promise<{ type: AISuggestionType; content: string } | null> {
  // Always generate local suggestion first
  const localSuggestion = generateLocalSuggestion(context);
  
  // If AI is not enabled, return local suggestion
  if (!AI_ENABLED || !openai) {
    return localSuggestion;
  }
  
  try {
    const tasksToday = context.tasks.filter(t => t.date === context.currentDate);
    const completed = tasksToday.filter(t => t.completed).length;
    const total = tasksToday.length;

    let promptContext = "";
    if (context.viewContext === "daily") {
      promptContext = `Generate an encouraging, actionable morning brief. User has ${total} tasks today, ${completed} completed. Be specific, motivating, and suggest smart prioritization.`;
    } else if (context.viewContext === "weekly") {
      promptContext = `Generate a strategic weekly planning insight. ${context.tasks.length} tasks this week. Suggest time blocking, workload balance, or productivity patterns. Be brief and actionable.`;
    } else {
      promptContext = `Generate a strategic monthly planning insight. ${context.tasks.length} tasks this month. Focus on goal achievement, milestone planning, and monthly rhythm. Be high-level and inspiring.`;
    }

    const prompt = `${promptContext}

Return ONLY valid JSON:
{
  "type": "morning_brief|pattern_insight|time_blocking",
  "content": "Your helpful, friendly, motivating suggestion in 1-2 sentences"
}`;

    // Use gpt-4o-mini for better compatibility with user's own API key, or gpt-5 with Replit AI Integrations
    const model = process.env.OPENAI_API_KEY ? "gpt-4o-mini" : "gpt-5";
    const response = await openai.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 300,
    });

    const parsed = JSON.parse(response.choices[0]?.message?.content || "{}");
    
    // Ensure content is not null or empty
    if (!parsed.content || parsed.content.trim() === "") {
      console.log("AI returned empty content, using local suggestion");
      return localSuggestion;
    }
    
    return {
      type: parsed.type || "pattern_insight",
      content: parsed.content,
    };
  } catch (error) {
    console.error("Error generating AI suggestion, using local suggestion:", error);
    return localSuggestion;
  }
}

export async function breakdownGoal(goalTitle: string, targetDate?: string): Promise<{ weeklyMilestones: string[]; dailyTasks: string[] }> {
  // Local fallback
  const localBreakdown = {
    weeklyMilestones: [
      `Week 1: Research and plan for "${goalTitle}"`,
      `Week 2: Begin initial work on "${goalTitle}"`,
      `Week 3: Make significant progress on "${goalTitle}"`,
      `Week 4: Complete and review "${goalTitle}"`
    ],
    dailyTasks: [
      `Define success criteria for ${goalTitle}`,
      `Break down ${goalTitle} into smaller tasks`,
      `Schedule time blocks for ${goalTitle}`,
      `Review progress on ${goalTitle}`,
      `Complete final steps for ${goalTitle}`
    ]
  };
  
  if (!AI_ENABLED || !openai) {
    return localBreakdown;
  }
  
  try {
    const prompt = `Break down this goal into 4 weekly milestones and 5 specific daily tasks that will help achieve it.

Goal: "${goalTitle}"
${targetDate ? `Target: ${targetDate}` : ""}

Be specific, actionable, and realistic. Consider dependencies and progressive complexity.

Return ONLY valid JSON:
{
  "weeklyMilestones": ["specific week 1 milestone", "week 2 milestone", "week 3 milestone", "week 4 milestone"],
  "dailyTasks": ["specific daily task 1", "daily task 2", "daily task 3", "daily task 4", "daily task 5"]
}`;

    // Use gpt-4o-mini for better compatibility with user's own API key, or gpt-5 with Replit AI Integrations
    const model = process.env.OPENAI_API_KEY ? "gpt-4o-mini" : "gpt-5";
    const response = await openai.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 800,
    });

    const parsed = JSON.parse(response.choices[0]?.message?.content || "{}");
    
    return {
      weeklyMilestones: parsed.weeklyMilestones && parsed.weeklyMilestones.length > 0 
        ? parsed.weeklyMilestones 
        : localBreakdown.weeklyMilestones,
      dailyTasks: parsed.dailyTasks && parsed.dailyTasks.length > 0 
        ? parsed.dailyTasks 
        : localBreakdown.dailyTasks,
    };
  } catch (error) {
    console.error("Error breaking down goal with AI, using local breakdown:", error);
    return localBreakdown;
  }
}
