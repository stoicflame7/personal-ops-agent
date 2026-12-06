# Personal Ops Agent

**Live app:** https://personal-ops-agent-r1n.onrender.com/
**Repo:** https://github.com/stoicflame7/personal-ops-agent

> The app runs on a free server that sleeps when idle. If the first load or first question takes about a minute, the server is waking up. Later questions are fast.

Ask questions in plain English and get answers from your own data. An AI agent decides which tool to call, reads your notes, your GitHub repos or your expenses, and replies with structured JSON that the page turns into a readable answer.

## Try these

- How much did I spend on food in December?
- What are my most recent GitHub repos?
- Explain database indexing from my notes.

## How it works

1. You type a question on the web page.
2. The Next.js API route sends it to a Gemini model together with three MCP tools.
3. The model calls the tools it needs (pass 1). The tools run in a separate MCP server process.
4. A second pass asks the model for a JSON answer in a fixed shape, `{ answer, tools_used, sources }`, and checks it with a zod schema.
5. The page shows the answer and which sources were checked. The list of sources comes from the tools that actually ran, not from the model, so it cannot invent one.

## The three tools

| Tool | What it does |
| --- | --- |
| `search_notes` | Keyword search over markdown notes, returns the top 3 passages |
| `github_repos` | Reads public repos from the GitHub API (8 second timeout) |
| `query_expenses` | Totals and lists expenses from Neon Postgres using filters; no raw SQL from the model |

## When something goes wrong

- Every AI call has a 30 second timeout. If it runs out or the API fails, the page shows a polite message and a Try again button instead of crashing.
- The API route returns 400 for bad input and 503 when the AI is unavailable.
- The database tool is read-only and uses parameterized queries.
- API keys live only in environment variables and are never sent to the browser or the MCP server.

## Tech

- Next.js 16, React, TypeScript
- Vercel AI SDK, Gemini (`gemini-3.5-flash-lite`)
- Model Context Protocol (MCP) server with `@modelcontextprotocol/sdk` and zod
- Neon Postgres
- Hosted on Render

## What the AI wrote and what I fixed

- The AI wrote the first versions of the MCP tools, the agent loop and the page layout.
- It invented a source file (`december_expenses.csv`) and used `$` instead of rupees, so I made the sources come from the tools that actually ran and told the model to use ₹.
- Some pasted files were cut off and broke the build, and Gemini rejected requests from the Singapore server, so I split the API route into smaller files and moved the deployment to Oregon.

More detail is in `AI_NOTES.md`.

## Run it on your computer

You need Node 24, a Neon database URL and a Gemini API key.

1. In `mcp-server`, create a `.env` file with `DATABASE_URL` and `GEMINI_API_KEY`, then run `npm install` and `npx tsx src/setup-db.ts`.
2. In `web`, create `.env.local` with `GEMINI_API_KEY`, then run `npm install` and `npm run dev`.
3. Open http://localhost:3000.