import path from "node:path";
import { createMCPClient } from "@ai-sdk/mcp";
import { StdioMCPTransport } from "@ai-sdk/mcp/mcp-stdio";
import { generateText, Output, isStepCount } from "ai";
import {
  AnswerSchema,
  LABELS,
  model,
  buildChildEnv,
  buildFinishPrompt,
  buildSystemPrompt,
} from "./config";

export async function askAgent(question: string) {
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
          `--env-file-if-exists=${path.join(mcpDir, ".env")}`,
          path.join(mcpDir, "src", "index.ts"),
        ],
        env: buildChildEnv(),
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
      prompt: buildFinishPrompt(question, draft.text),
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