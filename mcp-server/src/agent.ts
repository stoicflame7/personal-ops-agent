import { createMCPClient } from "@ai-sdk/mcp";
import { StdioMCPTransport } from "@ai-sdk/mcp/mcp-stdio";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText, Output, isStepCount } from "ai";
import { z } from "zod";

const google = createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });
const model = google(process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite");

// Every answer must match this shape (checked by zod)
const AnswerSchema = z.object({
  answer: z.string(),
  tools_used: z.array(z.string()),
  sources: z.array(z.string()),
});

const SYSTEM = `You are a personal assistant with tools for the user's notes, GitHub repos and expenses.
Today's date is ${new Date().toISOString().slice(0, 10)}.
The user's GitHub username is stoicflame7.
All money amounts are in Indian rupees (₹).
Always use the tools for facts about the user's data. Never invent data.`;

async function run(question: string) {
  let mcpClient: Awaited<ReturnType<typeof createMCPClient>> | undefined;
  try {
    mcpClient = await createMCPClient({
      transport: new StdioMCPTransport({
        command: process.execPath,
        args: ["--env-file=.env", "--import", "tsx", "src/index.ts"],
      }),
    });
    const tools = await mcpClient.tools();

    // Pass 1: let the AI call tools and write a draft answer
    const draft = await generateText({
      model,
      tools,
      system: SYSTEM,
      prompt: question,
      stopWhen: isStepCount(6),
      abortSignal: AbortSignal.timeout(30_000),
    });
    const toolsUsed = [
      ...new Set(draft.steps.flatMap((s) => s.toolCalls.map((c) => c.toolName))),
    ];

    // Pass 2: turn the draft into validated JSON
    const { output } = await generateText({
      model,
      output: Output.object({ schema: AnswerSchema }),
            prompt: `Question: ${question}\n\nDraft answer:\n${draft.text}\n\nReturn the final answer as JSON. Use empty arrays for "sources" and "tools_used".`,
      abortSignal: AbortSignal.timeout(30_000),
    });

        const labels: Record<string, string> = {
      search_notes: "your notes",
      github_repos: "GitHub",
      query_expenses: "expenses database",
    };
    return {
      ok: true as const,
      data: { ...output, tools_used: toolsUsed, sources: toolsUsed.map((t) => labels[t] ?? t) },
    };
  } catch (err) {
    console.error("Agent error:", err);
    return {
      ok: false as const,
      error:
        "Sorry, the AI is taking too long or is unavailable right now. Please try again in a moment.",
    };
  } finally {
    await mcpClient?.close();
  }
}

const question =
  process.argv.slice(2).join(" ") || "How much did I spend on food this month?";
console.log(JSON.stringify(await run(question), null, 2));