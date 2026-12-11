import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { clerkClient } from "@clerk/nextjs/server";
import type { User } from "@clerk/nextjs/server";
import AppNav from "@/components/AppNav";
import { isSiteAdmin } from "@/lib/admin";
import { allowanceOf, billingKey, type Billing } from "@/lib/billing";
import { db, ensureSchema } from "@/lib/db";
import { CATALOG, planFromLookupKey, stripe } from "@/lib/stripe";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const DAY = 86_400_000;
const TZ = "Asia/Kolkata";

// ---------- formatting ----------
const fmtDate = (ms: number | null | undefined) =>
  ms ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }).format(ms) : "–";
const fmtWhen = (ms: number | null | undefined) => {
  if (!ms) return "never";
  const mins = Math.round((Date.now() - ms) / 60_000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)} h ago`;
  const days = Math.round(mins / 1440);
  return days < 30 ? `${days} d ago` : fmtDate(ms);
};
const usd = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
const dayKey = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(ms); // YYYY-MM-DD

function emailOf(u: User) {
  return (u.emailAddresses.find((e) => e.id === u.primaryEmailAddressId) ?? u.emailAddresses[0])?.emailAddress ?? "";
}
function nameOf(u: User) {
  return [u.firstName, u.lastName].filter(Boolean).join(" ") || emailOf(u).split("@")[0];
}
const billingOf = (meta: unknown) => (((meta ?? {}) as Record<string, Billing | undefined>)[billingKey()] ?? {}) as Billing;

// ---------- data ----------
async function loadClerk() {
  const client = await clerkClient();
  const users: User[] = [];
  let total = 0;
  for (let offset = 0; offset < 2000; offset += 500) {
    const page = await client.users.getUserList({ limit: 500, offset, orderBy: "-created_at" });
    users.push(...page.data);
    total = page.totalCount;
    if (page.data.length < 500) break;
  }
  const orgs = (await client.organizations.getOrganizationList({ limit: 100, includeMembersCount: true })).data;
  // Which team(s) each person belongs to
  const teamsOf = new Map<string, string[]>();
  for (const org of orgs) {
    const members = await client.organizations.getOrganizationMembershipList({ organizationId: org.id, limit: 100 });
    for (const m of members.data) {
      const id = m.publicUserData?.userId;
      if (id) teamsOf.set(id, [...(teamsOf.get(id) ?? []), org.name]);
    }
  }
  return { users, total, orgs, teamsOf };
}

async function loadSubmittals() {
  await ensureSchema();
  const live = billingKey() === "billingLive";
  const q = db();
  const since = new Date(Date.now() - 30 * DAY);
  const [rows, perUser, first] = await Promise.all([
    q<{ day: string; n: number }[]>`
      select to_char(created_at at time zone 'Asia/Kolkata', 'YYYY-MM-DD') as day, count(*)::int as n
      from app.submittal_events where live = ${live} and created_at >= ${since}
      group by 1`,
    q<{ user_id: string; n: number; last: Date }[]>`
      select user_id, count(*)::int as n, max(created_at) as last
      from app.submittal_events where live = ${live} group by user_id`,
    q<{ first: Date | null; total: number }[]>`
      select min(created_at) as first, count(*)::int as total from app.submittal_events where live = ${live}`,
  ]);
  return {
    perDay: new Map(rows.map((r) => [r.day, r.n])),
    perUser: new Map(perUser.map((r) => [r.user_id, { n: r.n, last: r.last.getTime() }])),
    since: first[0]?.first?.getTime() ?? null,
    total: first[0]?.total ?? 0,
  };
}

// Questions visitors left in the website's help bubble, with their email
async function loadHelpRequests() {
  await ensureSchema();
  const rows = await db()<{ email: string; question: string; page: string; created_at: Date }[]>`
    select email, question, page, created_at from app.help_requests order by created_at desc limit 50`;
  return rows.map((r) => ({ ...r, when: r.created_at.getTime() }));
}

async function loadStripe() {
  const s = stripe();
  const [subs, invoices] = await Promise.all([
    s.subscriptions.list({ status: "all", limit: 100, expand: ["data.customer"] }),
    s.invoices.list({ status: "paid", limit: 50, expand: ["data.customer"] }),
  ]);
  const active = subs.data.filter((x) => x.status === "active" || x.status === "trialing");
  const mrr = active.reduce(
    (sum, x) => sum + x.items.data.reduce((a, i) => a + (i.price.unit_amount ?? 0) * (i.quantity ?? 1), 0),
    0,
  );
  const cutoff = (Date.now() - 30 * DAY) / 1000;
  const last30 = invoices.data.filter((i) => i.created >= cutoff).reduce((a, i) => a + i.amount_paid, 0);
  const custEmail = (c: unknown) =>
    c && typeof c === "object" && "email" in c ? ((c as { email: string | null }).email ?? "") : "";
  return {
    activeCount: active.length,
    pastDue: subs.data.filter((x) => x.status === "past_due" || x.status === "unpaid").length,
    mrr,
    last30,
    live: !!process.env.STRIPE_SECRET_KEY?.match(/^(sk|rk)_live/),
    subs: active.map((x) => ({
      email: custEmail(x.customer),
      plan: planFromLookupKey(x.items.data[0]?.price.lookup_key),
      amount: x.items.data[0]?.price.unit_amount ?? 0,
      since: x.start_date * 1000,
    })),
    payments: invoices.data.slice(0, 12).map((i) => ({
      email: i.customer_email || custEmail(i.customer),
      amount: i.amount_paid,
      what: i.lines.data[0]?.description ?? "",
      when: i.created * 1000,
    })),
  };
}

// The moment this request is served (read once, outside rendering)
async function requestTime() {
  return Date.now();
}

async function settle<T>(p: Promise<T>): Promise<{ ok: true; v: T } | { ok: false; err: string }> {
  try {
    return { ok: true, v: await p };
  } catch (e) {
    console.error("Admin page data source failed", e);
    return { ok: false, err: e instanceof Error ? e.message.slice(0, 140) : "unknown error" };
  }
}

// ---------- page ----------
export default async function AdminPage() {
  if (!(await isSiteAdmin())) notFound();

  const [clerk, subm, pay, help, now] = await Promise.all([
    settle(loadClerk()),
    settle(loadSubmittals()),
    settle(loadStripe()),
    settle(loadHelpRequests()),
    requestTime(),
  ]);

  const users = clerk.ok ? clerk.v.users : [];
  const newIn = (days: number) => users.filter((u) => u.createdAt >= now - days * DAY).length;
  const activeIn = (days: number) => users.filter((u) => (u.lastActiveAt ?? u.lastSignInAt ?? 0) >= now - days * DAY).length;

  // Last 14 days of sign-ups and submittals
  const days = Array.from({ length: 14 }, (_, i) => dayKey(now - (13 - i) * DAY));
  const signupsPerDay = new Map<string, number>();
  for (const u of users) signupsPerDay.set(dayKey(u.createdAt), (signupsPerDay.get(dayKey(u.createdAt)) ?? 0) + 1);
  const subPerDay = subm.ok ? subm.v.perDay : new Map<string, number>();
  const maxBar = Math.max(1, ...days.map((d) => Math.max(signupsPerDay.get(d) ?? 0, subPerDay.get(d) ?? 0)));
  const subToday = subPerDay.get(dayKey(now)) ?? 0;
  const sub7 = days.slice(-7).reduce((a, d) => a + (subPerDay.get(d) ?? 0), 0);
  const sub30 = subm.ok ? [...subm.v.perDay.values()].reduce((a, n) => a + n, 0) : 0;

  // Per-person rows
  const rows = users.map((u) => {
    const b = billingOf(u.privateMetadata);
    const a = allowanceOf(b);
    const logged = subm.ok ? subm.v.perUser.get(u.id) : undefined;
    const freeUsed = b.freeUsed ?? 0;
    return {
      id: u.id,
      name: nameOf(u),
      email: emailOf(u),
      joined: u.createdAt,
      lastSeen: u.lastActiveAt ?? u.lastSignInAt,
      plan: a.plan ? CATALOG[a.plan].name : (b.packCredits ?? 0) > 0 ? "Pack credits" : "Free",
      freeUsed,
      submittals: logged?.n ?? 0,
      teams: clerk.ok ? (clerk.v.teamsOf.get(u.id) ?? []) : [],
      trialOnly: !a.plan && !b.stripeCustomerId,
    };
  });
  const trial = rows.filter((r) => r.trialOnly);
  const trialUsed = trial.filter((r) => r.freeUsed > 0);
  const trialOut = trial.filter((r) => r.freeUsed >= 10);

  return (
    <>
      <AppNav />
      <main className="wrap app-main admin">
        <header className="admin-head">
          <h1>Admin</h1>
          <p className="fine">
            Only you can see this page. Times in India time. Updated {new Intl.DateTimeFormat("en-IN", { timeStyle: "short", timeZone: TZ }).format(now)}.
            {pay.ok && !pay.v.live ? " Stripe is in test mode." : ""}
          </p>
        </header>

        <section className="admin-kpis" aria-label="Key numbers">
          <Kpi label="Accounts" value={clerk.ok ? clerk.v.total : "–"} sub={clerk.ok ? `+${newIn(7)} this week · +${newIn(1)} today` : clerk.err} />
          <Kpi label="Active last 7 days" value={clerk.ok ? activeIn(7) : "–"} sub={clerk.ok ? `${activeIn(1)} today` : ""} />
          <Kpi label="Submittals" value={subm.ok ? sub30 : "–"} sub={subm.ok ? `last 30 days · ${sub7} this week · ${subToday} today` : subm.err} />
          <Kpi label="Paying accounts" value={pay.ok ? pay.v.activeCount : "–"} sub={pay.ok ? (pay.v.pastDue ? `${pay.v.pastDue} payment failing` : "none failing") : pay.err} />
          <Kpi label="Monthly recurring" value={pay.ok ? usd(pay.v.mrr) : "–"} sub="from active plans" />
          <Kpi label="Received, 30 days" value={pay.ok ? usd(pay.v.last30) : "–"} sub="paid invoices" />
        </section>

        <section className="admin-card">
          <h2>Last 14 days</h2>
          <div className="admin-legend">
            <span className="dot dot-a" /> Sign-ups <span className="dot dot-b" /> Submittals
          </div>
          <div className="admin-bars" role="img" aria-label="Daily sign-ups and submittals for the last 14 days">
            {days.map((d) => {
              const su = signupsPerDay.get(d) ?? 0;
              const sm = subPerDay.get(d) ?? 0;
              return (
                <div className="admin-day" key={d} title={`${d}: ${su} sign-ups, ${sm} submittals`}>
                  <div className="admin-pair">
                    <span className="bar bar-a" style={{ height: `${(su / maxBar) * 100}%` }}>{su || ""}</span>
                    <span className="bar bar-b" style={{ height: `${(sm / maxBar) * 100}%` }}>{sm || ""}</span>
                  </div>
                  <span className="admin-daylabel">{d.slice(8)}</span>
                </div>
              );
            })}
          </div>
          {subm.ok && subm.v.since && subm.v.since > now - 14 * DAY ? (
            <p className="fine">Submittal history starts {fmtDate(subm.v.since)}, when this page was added.</p>
          ) : subm.ok && !subm.v.since ? (
            <p className="fine">Submittals made from today onwards will appear here.</p>
          ) : null}
        </section>

        <section className="admin-card">
          <h2>Free-trial users who haven&apos;t paid</h2>
          <p className="fine">
            {trial.length} on the free trial · {trialUsed.length} have made at least one submittal · {trialOut.length} used all 10
            (your warmest leads).
          </p>
          <Table
            head={["Name", "Email", "Joined", "Free used", "Last seen"]}
            rows={trialUsed
              .sort((x, y) => y.freeUsed - x.freeUsed)
              .slice(0, 25)
              .map((r) => [r.name, <a key="e" href={`mailto:${r.email}`}>{r.email}</a>, fmtDate(r.joined), `${r.freeUsed} / 10`, fmtWhen(r.lastSeen)])}
            empty="Nobody has used a free submittal yet."
          />
        </section>

        <section className="admin-card">
          <h2>Questions from the help bubble</h2>
          {!help.ok && <p className="error">Couldn&apos;t load help requests: {help.err}</p>}
          <Table
            head={["When", "Email", "Question", "Page"]}
            rows={(help.ok ? help.v : []).map((r) => [
              fmtWhen(r.when),
              <a key="e" href={`mailto:${r.email}?subject=${encodeURIComponent("Your SubmitPro question")}`}>{r.email}</a>,
              <span key="q" className="wrap-cell-text">{r.question}</span>,
              r.page || "–",
            ])}
            empty="No questions yet. When a visitor leaves their email in the help bubble, it shows here."
          />
        </section>

        <section className="admin-card">
          <h2>Everyone, newest first</h2>
          {!clerk.ok && <p className="error">Couldn&apos;t load accounts from Clerk: {clerk.err}</p>}
          <Table
            head={["Name", "Email", "Joined", "Last seen", "Plan", "Team", "Submittals"]}
            rows={rows.slice(0, 200).map((r) => [
              r.name,
              <a key="e" href={`mailto:${r.email}`}>{r.email}</a>,
              fmtDate(r.joined),
              fmtWhen(r.lastSeen),
              r.plan,
              r.teams.join(", ") || "–",
              r.submittals ? `${r.submittals}` : r.freeUsed ? `${r.freeUsed}*` : "0",
            ])}
            empty="No accounts yet."
          />
          <p className="fine">* counted from the free allowance, before submittal logging started.</p>
        </section>

        <div className="two-col admin-two">
          <section className="admin-card">
            <h2>Active plans</h2>
            {!pay.ok && <p className="error">Couldn&apos;t load Stripe: {pay.err}</p>}
            <Table
              head={["Customer", "Plan", "Price", "Since"]}
              rows={(pay.ok ? pay.v.subs : []).map((x) => [x.email || "–", x.plan ? CATALOG[x.plan].name : "Other", `${usd(x.amount)}/mo`, fmtDate(x.since)])}
              empty="No paying customers yet."
            />
          </section>
          <section className="admin-card">
            <h2>Recent payments</h2>
            <Table
              head={["Customer", "Amount", "For", "When"]}
              rows={(pay.ok ? pay.v.payments : []).map((p) => [p.email || "–", usd(p.amount), p.what, fmtDate(p.when)])}
              empty="No payments yet."
            />
          </section>
        </div>

        {clerk.ok && clerk.v.orgs.length > 0 && (
          <section className="admin-card">
            <h2>Teams</h2>
            <Table
              head={["Team", "Members", "Plan", "Used this month", "Created"]}
              rows={clerk.v.orgs.map((o) => {
                const a = allowanceOf(billingOf(o.privateMetadata), { free: false });
                return [o.name, `${o.membersCount ?? "–"}`, a.plan ? CATALOG[a.plan].name : "No plan", a.plan ? `${a.planUsed} / ${a.planLimit}` : "–", fmtDate(o.createdAt)];
              })}
              empty=""
            />
          </section>
        )}

        <section className="admin-card">
          <h2>More detail</h2>
          <ul className="admin-links">
            <li><a href="https://vercel.com/dashboard" target="_blank" rel="noreferrer">Vercel Analytics</a>: visitors, pages, countries, where they came from</li>
            <li><a href="https://dashboard.clerk.com" target="_blank" rel="noreferrer">Clerk</a>: accounts, sign-ins, teams</li>
            <li><a href="https://dashboard.stripe.com" target="_blank" rel="noreferrer">Stripe</a>: payments, refunds, invoices</li>
            <li><a href="https://search.google.com/search-console" target="_blank" rel="noreferrer">Google Search Console</a>: searches that show SubmitPro</li>
          </ul>
        </section>
      </main>
    </>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="admin-kpi">
      <span className="admin-kpi-label">{label}</span>
      <span className="admin-kpi-value">{value}</span>
      {sub ? <span className="admin-kpi-sub">{sub}</span> : null}
    </div>
  );
}

function Table({ head, rows, empty }: { head: string[]; rows: React.ReactNode[][]; empty: string }) {
  if (!rows.length) return empty ? <p className="fine">{empty}</p> : null;
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
