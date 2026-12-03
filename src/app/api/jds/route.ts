import { currentAccount } from "@/lib/account";
import { db, ensureSchema } from "@/lib/db";
import { rateLimited } from "@/lib/ratelimit";

export const runtime = "nodejs";

const MAX_BODY = 30_000;
const MAX_SAVED = 500;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Job descriptions are shared with the whole team when working in a team, otherwise personal
async function owner() {
  const { userId, orgId, isAdmin } = await currentAccount();
  if (!userId) return null;
  return orgId
    ? { kind: "org" as const, id: orgId, userId, isAdmin }
    : { kind: "user" as const, id: userId, userId, isAdmin: true };
}

function fail(err: unknown) {
  console.error("Saved JDs failed", err);
  const msg = err instanceof Error && err.message.includes("POSTGRES_URL") ? err.message : "Could not reach saved job descriptions.";
  return Response.json({ error: msg }, { status: 500 });
}

// List (no id) or fetch one (?id=)
export async function GET(req: Request) {
  const o = await owner();
  if (!o) return Response.json({ error: "Please sign in first." }, { status: 401 });
  const slow = await rateLimited([[`jds:read:${o.userId}`, 120, 60]]);
  if (slow) return slow;
  try {
    await ensureSchema();
    const sql = db();
    const id = new URL(req.url).searchParams.get("id");
    if (id && !UUID.test(id)) return Response.json({ error: "That job description was not found." }, { status: 404 });
    if (id) {
      const [row] = await sql`
        select id, title, client, body from app.saved_jds
        where id = ${id} and owner_kind = ${o.kind} and owner_id = ${o.id}`;
      if (!row) return Response.json({ error: "That job description was not found." }, { status: 404 });
      return Response.json({ jd: row });
    }
    const rows = await sql`
      select id, title, client, created_by, updated_at from app.saved_jds
      where owner_kind = ${o.kind} and owner_id = ${o.id}
      order by updated_at desc limit ${MAX_SAVED}`;
    return Response.json({ jds: rows, shared: o.kind === "org" });
  } catch (err) {
    return fail(err);
  }
}

// Save a new job description
export async function POST(req: Request) {
  const o = await owner();
  if (!o) return Response.json({ error: "Please sign in first." }, { status: 401 });
  const slow = await rateLimited([[`jds:write:${o.userId}`, 30, 60]]);
  if (slow) return slow;
  const input = (await req.json().catch(() => ({}))) as { title?: string; client?: string; body?: string };
  const title = (input.title ?? "").trim().slice(0, 120);
  const client = (input.client ?? "").trim().slice(0, 120);
  const body = (input.body ?? "").trim();
  if (!title) return Response.json({ error: "Give the job description a name, e.g. the job title." }, { status: 400 });
  if (body.length < 50) return Response.json({ error: "Paste the job description before saving it." }, { status: 400 });
  if (body.length > MAX_BODY) return Response.json({ error: "That job description is too long to save." }, { status: 400 });
  try {
    await ensureSchema();
    const sql = db();
    const [{ count }] = await sql`
      select count(*)::int as count from app.saved_jds where owner_kind = ${o.kind} and owner_id = ${o.id}`;
    if (count >= MAX_SAVED) {
      return Response.json({ error: `You can keep up to ${MAX_SAVED} job descriptions. Delete some old ones first.` }, { status: 400 });
    }
    const [row] = await sql`
      insert into app.saved_jds (owner_kind, owner_id, title, client, body, created_by)
      values (${o.kind}, ${o.id}, ${title}, ${client}, ${body}, ${o.userId})
      returning id, title, client, created_by, updated_at`;
    return Response.json({ jd: row });
  } catch (err) {
    return fail(err);
  }
}

// Delete: whoever saved it, or a team admin
export async function DELETE(req: Request) {
  const o = await owner();
  if (!o) return Response.json({ error: "Please sign in first." }, { status: 401 });
  const slow = await rateLimited([[`jds:write:${o.userId}`, 30, 60]]);
  if (slow) return slow;
  const id = new URL(req.url).searchParams.get("id");
  if (!id || !UUID.test(id)) return Response.json({ error: "Missing id." }, { status: 400 });
  try {
    await ensureSchema();
    const sql = db();
    const rows = await sql`
      delete from app.saved_jds
      where id = ${id} and owner_kind = ${o.kind} and owner_id = ${o.id}
        and (${o.isAdmin} or created_by = ${o.userId})
      returning id`;
    if (!rows.length) {
      return Response.json({ error: "Only the person who saved it or a team admin can delete it." }, { status: 403 });
    }
    return Response.json({ deleted: id });
  } catch (err) {
    return fail(err);
  }
}
