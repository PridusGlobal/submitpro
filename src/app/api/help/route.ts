import Anthropic from "@anthropic-ai/sdk";
import { HELP_ANSWER_SCHEMA, HELP_SYSTEM_PROMPT, cleanTurns, visitorKey } from "@/lib/helpdesk";
import { rateLimited } from "@/lib/ratelimit";

// Answers questions typed into the "How can I help?" bubble. Open to signed-out visitors,
// so it is rate limited per visitor and overall. Visitors' messages are never logged or stored here.
export const runtime = "nodejs";
export const maxDuration = 60;

// Same model as the submittals unless HELP_MODEL is set in Vercel
const MODEL = process.env.HELP_MODEL || process.env.SUBMITPRO_MODEL || "claude-sonnet-5-5";

const NOT_SURE =
  "I'm not sure about that one. Leave your email and someone from the team will reply.";

type Answer = { answer: string; needsHuman: boolean };

function reply(a: Answer, status = 200) {
  return Response.json(a, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const who = visitorKey(req);
  const slow = await rateLimited([
    [`help:min:${who}`, 8, 60],
    [`help:day:${who}`, 80, 86_400],
    // A ceiling for the whole site, so a flood of questions can't run up the AI bill
    ["help:all:hour", 400, 3600],
  ]);
  if (slow) return slow;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "That message couldn't be read." }, { status: 400 });
  }
  const checked = cleanTurns((body as { messages?: unknown } | null)?.messages);
  if ("error" in checked) return Response.json({ error: checked.error }, { status: 400 });

  // Without the AI key the bubble still works: it offers the email form
  if (!process.env.ANTHROPIC_API_KEY) return reply({ answer: NOT_SURE, needsHuman: true });

  const client = new Anthropic();
  try {
    const message = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      // The instructions never change, so they are cached between visitors
      system: [{ type: "text", text: HELP_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: checked.turns.map((t) => ({ role: t.role, content: t.text })),
      // Short, simple answers: low effort keeps replies quick
      output_config: { effort: "low", format: { type: "json_schema", schema: HELP_ANSWER_SCHEMA } },
      // If the model declines a harmless question, the AI provider retries on its standard backup model
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });

    if (message.stop_reason === "refusal") return reply({ answer: NOT_SURE, needsHuman: true });

    const text = message.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();
    try {
      const parsed = JSON.parse(text) as { answer?: unknown; needs_human?: unknown };
      const answer = typeof parsed.answer === "string" ? parsed.answer.trim() : "";
      if (!answer) return reply({ answer: NOT_SURE, needsHuman: true });
      return reply({ answer: answer.slice(0, 2000), needsHuman: parsed.needs_human === true });
    } catch {
      // Cut off or not in the expected shape
      return reply({ answer: NOT_SURE, needsHuman: true });
    }
  } catch (err) {
    // Log only the kind of failure, never what the visitor typed
    const status = err instanceof Anthropic.APIError ? err.status : undefined;
    console.error("Help bubble AI request failed", status ?? (err instanceof Error ? err.name : "unknown"));
    return reply({
      answer: "Sorry, I can't answer right now. Leave your email and the team will reply.",
      needsHuman: true,
    });
  }
}
