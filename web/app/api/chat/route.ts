import { askAgent } from "./agent";
import { RequestSchema } from "./config";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: "Please type a question (up to 500 characters)." },
      { status: 400 }
    );
  }
  const result = await askAgent(parsed.data.question);
  return Response.json(result, { status: result.ok ? 200 : 503 });
}