import { db, ensureSchema } from "./db";

// Fixed-window rate limits shared by every server instance (stored in Postgres).
// Example: limit(`submittal:${userId}`, 8, 60) allows 8 requests per minute.
export async function limit(key: string, max: number, windowSeconds: number) {
  try {
    await ensureSchema();
    const sql = db();
    const [row] = await sql<{ count: number; reset_at: Date }[]>`
      insert into app.rate_limits (key, window_start, count)
      values (${key}, now(), 1)
      on conflict (key) do update set
        count = case when app.rate_limits.window_start < now() - make_interval(secs => ${windowSeconds})
                     then 1 else app.rate_limits.count + 1 end,
        window_start = case when app.rate_limits.window_start < now() - make_interval(secs => ${windowSeconds})
                     then now() else app.rate_limits.window_start end
      returning count, window_start + make_interval(secs => ${windowSeconds}) as reset_at`;
    // Now and then, clear out old windows
    if (Math.random() < 0.01) await sql`delete from app.rate_limits where window_start < now() - interval '1 day'`;
    const retryAfter = Math.max(1, Math.ceil((new Date(row.reset_at).getTime() - Date.now()) / 1000));
    return { ok: row.count <= max, retryAfter };
  } catch (err) {
    // Never lock real users out because the limiter itself had a problem
    console.error("Rate limiter unavailable", err instanceof Error ? err.message : err);
    return { ok: true, retryAfter: 0 };
  }
}

// Checks several limits; returns a ready-made 429 response when one is exceeded
export async function rateLimited(rules: [key: string, max: number, windowSeconds: number][]) {
  for (const [key, max, win] of rules) {
    const r = await limit(key, max, win);
    if (!r.ok) {
      return Response.json(
        { error: `Too many requests. Please wait ${r.retryAfter < 120 ? `${r.retryAfter} seconds` : `${Math.ceil(r.retryAfter / 60)} minutes`} and try again.`, code: "rate_limited" },
        { status: 429, headers: { "Retry-After": String(r.retryAfter) } },
      );
    }
  }
  return null;
}
