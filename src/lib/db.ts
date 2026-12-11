import postgres from "postgres";

// One shared connection pool per server instance. Vercel's Supabase integration
// sets POSTGRES_URL (a pooled connection), so prepared statements are turned off.
let sql: postgres.Sql | null = null;
let ready: Promise<void> | null = null;

export function db() {
  const url = process.env.POSTGRES_URL || process.env.DATABASE_URL;
  if (!url) throw new Error("Database is not connected yet (POSTGRES_URL is missing).");
  if (!sql) {
    // Drop extras such as ?sslmode=…&supa=… that the client would pass to the server as settings
    const clean = new URL(url);
    clean.search = "";
    sql = postgres(clean.toString(), { prepare: false, max: 3, idle_timeout: 20, ssl: "require" });
  }
  return sql;
}

// Creates the tables on first use. They live in a private "app" schema that
// Supabase's public REST API does not expose, with row-level security on as a second lock.
export async function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      const q = db();
      await q`create schema if not exists app`;
      await q`
        create table if not exists app.saved_jds (
          id uuid primary key default gen_random_uuid(),
          owner_kind text not null check (owner_kind in ('user', 'org')),
          owner_id text not null,
          title text not null,
          client text not null default '',
          body text not null,
          created_by text not null,
          created_at timestamptz not null default now(),
          updated_at timestamptz not null default now()
        )`;
      await q`create index if not exists saved_jds_owner on app.saved_jds (owner_kind, owner_id, updated_at desc)`;
      await q`alter table app.saved_jds enable row level security`;
      await q`
        create table if not exists app.rate_limits (
          key text primary key,
          window_start timestamptz not null default now(),
          count integer not null default 0
        )`;
      await q`alter table app.rate_limits enable row level security`;
      // One row per finished submittal: who, which account paid, when. Never any resume or JD content.
      await q`
        create table if not exists app.submittal_events (
          id bigserial primary key,
          user_id text not null,
          org_id text,
          holder_kind text not null,
          source text not null,
          live boolean not null default true,
          created_at timestamptz not null default now()
        )`;
      await q`create index if not exists submittal_events_time on app.submittal_events (created_at desc)`;
      await q`alter table app.submittal_events enable row level security`;
      // Questions from the website's help bubble that a visitor asked the team to answer by email
      await q`
        create table if not exists app.help_requests (
          id bigserial primary key,
          email text not null,
          question text not null,
          page text not null default '',
          created_at timestamptz not null default now()
        )`;
      await q`create index if not exists help_requests_time on app.help_requests (created_at desc)`;
      await q`alter table app.help_requests enable row level security`;
    })().catch((err) => {
      ready = null; // try again on the next request
      throw err;
    });
  }
  return ready;
}
