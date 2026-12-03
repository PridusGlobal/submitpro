import { clerkClient } from "@clerk/nextjs/server";
import { CATALOG, type PlanId } from "./stripe";

// Billing state lives in each user's private Clerk metadata (never sent to the browser).
export type Billing = {
  stripeCustomerId?: string;
  subscriptionId?: string | null;
  plan?: PlanId | null;
  status?: string | null; // Stripe subscription status: active, past_due, canceled...
  periodStart?: number | null; // unix seconds
  periodEnd?: number | null;
  usedThisPeriod?: number;
  usagePeriodStart?: number | null; // which period usedThisPeriod belongs to
  freeUsed?: number;
  packCredits?: number;
  processedSessions?: string[]; // checkout sessions already credited (avoid double credit)
};

export const FREE_SUBMITTALS = 10;
const ACTIVE = new Set(["active", "trialing"]);

// Test-mode and live-mode Stripe records are kept apart, so switching keys never
// mixes a sandbox customer or subscription with real ones.
function billingKey(): "billing" | "billingLive" {
  return process.env.STRIPE_SECRET_KEY?.startsWith("sk_live") || process.env.STRIPE_SECRET_KEY?.startsWith("rk_live")
    ? "billingLive"
    : "billing";
}

export async function getBilling(userId: string): Promise<Billing> {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const meta = user.privateMetadata as Record<string, Billing | undefined>;
  return (meta[billingKey()] ?? {}) as Billing;
}

export async function setBilling(userId: string, patch: Partial<Billing>) {
  const client = await clerkClient();
  await client.users.updateUserMetadata(userId, { privateMetadata: { [billingKey()]: patch } });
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

export function allowanceOf(b: Billing): Allowance {
  const activePlan = b.plan && b.status && ACTIVE.has(b.status) ? b.plan : null;
  const planLimit = activePlan ? CATALOG[activePlan].limit : 0;
  // Usage resets when Stripe starts a new billing period
  const planUsed = activePlan && b.usagePeriodStart === b.periodStart ? (b.usedThisPeriod ?? 0) : 0;
  const planLeft = Math.max(0, planLimit - planUsed);
  const freeLeft = Math.max(0, FREE_SUBMITTALS - (b.freeUsed ?? 0));
  const packCredits = Math.max(0, b.packCredits ?? 0);
  const source = planLeft > 0 ? "plan" : !activePlan && freeLeft > 0 ? "free" : packCredits > 0 ? "pack" : null;
  return {
    plan: activePlan,
    planName: activePlan ? CATALOG[activePlan].name : "Free",
    status: b.status ?? null,
    planLimit,
    planUsed,
    periodEnd: activePlan ? (b.periodEnd ?? null) : null,
    freeLeft: activePlan ? 0 : freeLeft,
    packCredits,
    remaining: planLeft + (activePlan ? 0 : freeLeft) + packCredits,
    source,
  };
}

// Record one successful submittal against whichever allowance it used
export async function consumeOne(userId: string, b: Billing, source: Allowance["source"]) {
  if (source === "plan") {
    const same = b.usagePeriodStart === b.periodStart;
    await setBilling(userId, {
      usedThisPeriod: (same ? (b.usedThisPeriod ?? 0) : 0) + 1,
      usagePeriodStart: b.periodStart ?? null,
    });
  } else if (source === "free") {
    await setBilling(userId, { freeUsed: (b.freeUsed ?? 0) + 1 });
  } else if (source === "pack") {
    await setBilling(userId, { packCredits: Math.max(0, (b.packCredits ?? 0) - 1) });
  }
}
