import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const NOTES_DIR = path.resolve(__dirname, "../../notes");
import pg from "pg";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const server = new McpServer({
  name: "personal-ops-agent",
  version: "1.0.0",
});

server.registerTool(
  "search_notes",
  {
    description:
      "Search the user's markdown notes by keywords and return the best matching passages",
    inputSchema: { query: z.string().min(1) },
  },
  async ({ query }) => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const files = (await readdir(NOTES_DIR)).filter((f) => f.endsWith(".md"));
    const results: { file: string; passage: string; score: number }[] = [];

    for (const file of files) {
      const text = await readFile(path.join(NOTES_DIR, file), "utf-8");
      for (const passage of text.split(/\n\s*\n/)) {
        const lower = passage.toLowerCase();
        const score = words.filter((w) => lower.includes(w)).length;
        if (score > 0) results.push({ file, passage: passage.trim(), score });
      }
    }

    results.sort((a, b) => b.score - a.score);
    const matches = results.slice(0, 3);

    return {
      content: [{ type: "text", text: JSON.stringify({ query, matches }, null, 2) }],
    };
  }
);
server.registerTool(
  "github_repos",
  {
    description:
      "List a GitHub user's public repositories with description, language, stars and last update",
    inputSchema: { username: z.string().min(1) },
  },
  async ({ username }) => {
    try {
      const res = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=10`,
        {
          headers: { "User-Agent": "personal-ops-agent" },
          signal: AbortSignal.timeout(8000),
        }
      );
      if (!res.ok) {
        return {
          isError: true,
          content: [{ type: "text", text: `GitHub request failed with status ${res.status}` }],
        };
      }
      const repos = (await res.json()) as any[];
      const simplified = repos.map((r) => ({
        name: r.name,
        description: r.description,
        language: r.language,
        stars: r.stargazers_count,
        updated: r.updated_at,
        url: r.html_url,
      }));
      return {
        content: [{ type: "text", text: JSON.stringify({ username, repos: simplified }, null, 2) }],
      };
    } catch {
      return {
        isError: true,
        content: [{ type: "text", text: "Could not reach GitHub right now. Please try again." }],
      };
    }
  }
);
server.registerTool(
  "query_expenses",
  {
    description:
      "Look up the user's expenses. Optionally filter by category and by date range (YYYY-MM-DD). Returns the total, a per-category breakdown, and the matching expenses.",
    inputSchema: {
      category: z.string().optional(),
      from_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      to_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    },
  },
  async ({ category, from_date, to_date }) => {
    try {
      const conditions: string[] = [];
      const values: string[] = [];
      if (category) {
        values.push(category.toLowerCase());
        conditions.push(`LOWER(category) = $${values.length}`);
      }
      if (from_date) {
        values.push(from_date);
        conditions.push(`spent_on >= $${values.length}`);
      }
      if (to_date) {
        values.push(to_date);
        conditions.push(`spent_on <= $${values.length}`);
      }
      const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const { rows } = await pool.query(
        `SELECT id, amount::float AS amount, category, note, spent_on::text AS spent_on
         FROM expenses ${where} ORDER BY spent_on DESC LIMIT 50`,
        values
      );

      const total = Math.round(rows.reduce((s, r) => s + r.amount, 0) * 100) / 100;
      const byCategory: Record<string, number> = {};
      for (const r of rows) {
        byCategory[r.category] = (byCategory[r.category] ?? 0) + r.amount;
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { total, count: rows.length, by_category: byCategory, expenses: rows },
              null,
              2
            ),
          },
        ],
      };
    } catch {
      return {
        isError: true,
        content: [{ type: "text", text: "Could not read expenses right now. Please try again." }],
      };
    }
  }
);
const transport = new StdioServerTransport();
await server.connect(transport);