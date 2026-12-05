import path from "node:path";
import { createMCPClient } from "@ai-sdk/mcp";
import { StdioMCPTransport } from "@ai-sdk/mcp/mcp-stdio";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText, Output, isStepCount } from "ai";
import { z } from "zod";

const RequestSchema = z.object({
  question: z.string().trim().min(1).max(500),
});

const AnswerSchema = z.object({
  answer: z.string(),
  tools_used: z.array(z.string()),
  sources: z.array(z.string()),
});

const LABELS: Record<string, string> = {
  search_notes: "your notes",
  github_repos: "GitHub",
  query_expenses: "expenses database",
};

const google = createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });
const model = google(process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite");

function buildSystemPrompt() {
  return [
    "You are a personal assistant with tools for the user's notes, GitHub repos and expenses.",
    `Today's date is ${new Date().toISOString().slice(0, 10)}.`,
    "The user's GitHub username is stoicflame7.",
    "All money amounts are in Indian rupees (₹).",
    "Always use the tools for facts about the user's data. Never invent data.",
  ].join("\n");
}

async function run(question: string) {
  // The MCP server lives in the sibling folder
  const mcpDir = path.resolve(process.cwd(), "../mcp-server");
  const tsxCli = path.join(mcpDir, "node_modules", "tsx", "dist", "cli.mjs");

  let mcpClient: Awaited<ReturnType<typeof createMCPClient>> | undefined;
  try {
    mcpClient = await createMCPClient({
      transport: new StdioMCPTransport({
        command: process.execPath,
        args: [
          tsxCli,
          `--env-file=${path.join(mcpDir, ".env")}`,
          path.join(mcpDir, "src", "index.ts"),
        ],
      }),
    });
    const tools = await mcpClient.tools();

    const draft = await generateText({
      model,
      tools,
      system: buildSystemPrompt(),
      prompt: question,
      stopWhen: isStepCount(6),
      abortSignal: AbortSignal.timeout(30_000),
    });
    const toolsUsed = [
      ...new Set(draft.steps.flatMap((s) => s.toolCalls.map((c) => c.toolName))),
    ];

    const { output } = await generateText({
      model,
      output: Output.object({ schema: AnswerSchema }),
      prompt: [
        `Question: ${question}`,
        "",
        "Draft answer:",
        draft.text,
        "",
        'Return the final answer as JSON. Use empty arrays for "sources" and "tools_used".',
        'In "answer", write short plain text. For a list, put each item on its own line starting with "- ". Do not use bold or other markdown.',
      ].join("\n"),
      abortSignal: AbortSignal.timeout(30_000),
    });

    return {
      ok: true as const,
      data: {
        ...output,
        tools_used: toolsUsed,
        sources: toolsUsed.map((t) => LABELS[t] ?? t),
      },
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

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: "Please type a question (up to 500 characters)." },
      { status: 400 }
    );
  }
  const result = await run(parsed.data.question);
  return Response.json(result, { status: result.ok ? 200 : 503 });
}
