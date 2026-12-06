import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";

export const RequestSchema = z.object({
  question: z.string().trim().min(1).max(500),
});

export const AnswerSchema = z.object({
  answer: z.string(),
  tools_used: z.array(z.string()),
  sources: z.array(z.string()),
});

export const LABELS: Record<string, string> = {
  search_notes: "your notes",
  github_repos: "GitHub",
  query_expenses: "expenses database",
};

const google = createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });
export const model = google(process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite");

export function buildSystemPrompt() {
  return [
    "You are a personal assistant with tools for the user's notes, GitHub repos and expenses.",
    `Today's date is ${new Date().toISOString().slice(0, 10)}.`,
    "The user's GitHub username is stoicflame7.",
    "All money amounts are in Indian rupees (₹).",
    "Always use the tools for facts about the user's data. Never invent data.",
  ].join("\n");
}

export function buildFinishPrompt(question: string, draft: string) {
  return [
    `Question: ${question}`,
    "",
    "Draft answer:",
    draft,
    "",
    'Return the final answer as JSON. Use empty arrays for "sources" and "tools_used".',
    'In "answer", write short plain text. For a list, put each item on its own line starting with "- ". Do not use bold or other markdown.',
  ].join("\n");
}

// The MCP helper gets the environment, except the Gemini key it doesn't need
export function buildChildEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (typeof value === "string" && key !== "GEMINI_API_KEY") {
      env[key] = value;
    }
  }
  return env;
}