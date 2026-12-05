import { clerkClient } from "@clerk/nextjs/server";
import { CATALOG, type PlanId } from "./stripe";

// Billing state lives in private Clerk metadata (never sent to the browser):
// on the user for personal accounts, on the organization for teams.
export type Billing = {
  stripeCustomerId?: string;
  subscriptionId?: string | null;
  plan?: PlanId | null;
  status?: string | null; // Stripe subscription status: active, past_due, canceled...
  periodStart?: number | null; // unix seconds
  periodEnd?: number | null;
  usedThisPeriod?: number;
  usagePeriodStart?: number | null; // which period usedThisPeriod belongs to
  // Teams: submittals per recruiter in the current period, as [userId, count] pairs.
  // (A list, because Clerk merges objects but replaces lists, so a new month starts clean.)
  memberUsage?: [string, number][];
  freeUsed?: number;
  packCredits?: number;
  processedSessions?: string[]; // checkout sessions already credited (avoid double credit)
};

// Who pays: a person or a team (Clerk organization)
export type Holder = { kind: "user" | "org"; id: string };

export const FREE_SUBMITTALS = 10;
// Maximum recruiters per team plan (Clerk's free tier allows up to 20 per organization)
export const SEATS: Record<PlanId, number> = { starter: 1, team: 10, agency: 20 };
export const DEFAULT_TEAM_SEATS = 20;
const ACTIVE = new Set(["active", "trialing"]);

// Test-mode and live-mode Stripe records are kept apart, so switching keys never
// mixes a sandbox customer or subscription with real ones.
export function billingKey(): "billing" | "billingLive" {
  return process.env.STRIPE_SECRET_KEY?.startsWith("sk_live") || process.env.STRIPE_SECRET_KEY?.startsWith("rk_live")
    ? "billingLive"
    : "billing";
}

export async function getBillingFor(h: Holder): Promise<Billing> {
  const client = await clerkClient();
  const meta =
    h.kind === "org"
      ? (await client.organizations.getOrganization({ organizationId: h.id })).privateMetadata
      : (await client.users.getUser(h.id)).privateMetadata;
  return ((meta as Record<string, Billing | undefined>)[billingKey()] ?? {}) as Billing;
}

export async function setBillingFor(h: Holder, patch: Partial<Billing>) {
  const client = await clerkClient();
  const privateMetadata = { [billingKey()]: patch };
  if (h.kind === "org") await client.organizations.updateOrganizationMetadata(h.id, { privateMetadata });
  else await client.users.updateUserMetadata(h.id, { privateMetadata });
}

// Older call sites: personal billing
export const getBilling = (userId: string) => getBillingFor({ kind: "user", id: userId });
export const setBilling = (userId: string, patch: Partial<Billing>) => setBillingFor({ kind: "user", id: userId }, patch);

export function hasActivePlan(b: Billing) {
  return !!(b.plan && b.status && ACTIVE.has(b.status));
}

// Which account pays for this recruiter's next submittal.
// Working inside a team that has a plan or credits -> the team pays. Otherwise the person pays.
export async function resolveHolder(userId: string, orgId: string | null | undefined) {
  if (orgId) {
    const org: Holder = { kind: "org", id: orgId };
    const b = await getBillingFor(org);
    if (hasActivePlan(b) || (b.packCredits ?? 0) > 0) return { holder: org, billing: b };
  }
  const me: Holder = { kind: "user", id: userId };
  return { holder: me, billing: await getBillingFor(me) };
}

export type Allowance = {
  plan: PlanId | null;
  planName: string;
  status: string | null;
  planLimit: number;
  planUsed: number;
  periodEnd: number | null;
  freeLeft: number;
  packCredits: number;
  remaining: number;
  source: "plan" | "free" | "pack" | null; // what the next submittal will use
};

export function allowanceOf(b: Billing, opts: { free?: boolean } = {}): Allowance {
  const allowFree = opts.free ?? true; // teams don't get the 10 personal free submittals
  const activePlan = hasActivePlan(b) ? b.plan! : null;
  const planLimit = activePlan ? CATALOG[activePlan].limit : 0;
  // Usage resets when Stripe starts a new billing period
  const samePeriod = b.usagePeriodStart === b.periodStart;
  const planUsed = activePlan && samePeriod ? (b.usedThisPeriod ?? 0) : 0;
  const planLeft = Math.max(0, planLimit - planUsed);
  const freeLeft = allowFree && !activePlan ? Math.max(0, FREE_SUBMITTALS - (b.freeUsed ?? 0)) : 0;
  const packCredits = Math.max(0, b.packCredits ?? 0);
  const source = planLeft > 0 ? "plan" : freeLeft > 0 ? "free" : packCredits > 0 ? "pack" : null;
  return {
    plan: activePlan,
    planName: activePlan ? CATALOG[activePlan].name : allowFree ? "Free" : "No plan",
    status: b.status ?? null,
    planLimit,
    planUsed,
    periodEnd: activePlan ? (b.periodEnd ?? null) : null,
    freeLeft,
    packCredits,
    remaining: planLeft + freeLeft + packCredits,
    source,
  };
}

// Submittals each recruiter has made this period (teams)
export function memberUsageOf(b: Billing): Record<string, number> {
  if (b.usagePeriodStart !== b.periodStart || !Array.isArray(b.memberUsage)) return {};
  return Object.fromEntries(b.memberUsage);
}

// Record one successful submittal against whichever allowance it used
export async function consumeOne(h: Holder, b: Billing, source: Allowance["source"], byUserId: string) {
  if (source === "plan") {
    const same = b.usagePeriodStart === b.periodStart;
    const members = same ? memberUsageOf(b) : {};
    if (h.kind === "org") members[byUserId] = (members[byUserId] ?? 0) + 1;
    await setBillingFor(h, {
      usedThisPeriod: (same ? (b.usedThisPeriod ?? 0) : 0) + 1,
      usagePeriodStart: b.periodStart ?? null,
      ...(h.kind === "org" ? { memberUsage: Object.entries(members) } : {}),
    });
  } else if (source === "free") {
    await setBillingFor(h, { freeUsed: (b.freeUsed ?? 0) + 1 });
  } else if (source === "pack") {
    await setBillingFor(h, { packCredits: Math.max(0, (b.packCredits ?? 0) - 1) });
  }
}
