import { db, ensureSchema } from "@/lib/db";
import { HELP_LIMITS, isEmail, visitorKey } from "@/lib/helpdesk";
import { rateLimited } from "@/lib/ratelimit";
import { SUPPORT_EMAIL } from "@/lib/site";

// Saves a help-bubble question with the visitor's email so the team can reply.
// They appear on the /admin page. Never logged.
export const runtime = "nodejs";

export async function POST(req: Request) {
  const slow = await rateLimited([
    [`help:contact:${visitorKey(req)}`, 5, 3600],
    ["help:contact:all", 200, 86_400],
  ]);
  if (slow) return slow;

  let body: { email?: unknown; question?: unknown; page?: unknown } | null = null;
  try {
    body = await req.json();
  } catch {
    // handled below
  }
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const question = typeof body?.question === "string" ? body.question.trim().slice(0, HELP_LIMITS.maxQuestion) : "";
  const pageRaw = typeof body?.page === "string" ? body.page.trim() : "";
  const page = pageRaw.startsWith("/") ? pageRaw.slice(0, 200) : "";

  if (!isEmail(email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (!question) return Response.json({ error: "Please type your question." }, { status: 400 });

  try {
    await ensureSchema();
    const sql = db();
    await sql`insert into app.help_requests (email, question, page) values (${email}, ${question}, ${page})`;
    // Now and then, remove requests older than a year
    if (Math.random() < 0.02) await sql`delete from app.help_requests where created_at < now() - interval '365 days'`;
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Could not save a help request", err instanceof Error ? err.name : "unknown");
    return Response.json(
      { error: `Sorry, that didn't go through. Please email ${SUPPORT_EMAIL} instead.` },
      { status: 500 },
    );
  }
}
