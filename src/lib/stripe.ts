import Stripe from "stripe";

let client: Stripe | null = null;

// One shared Stripe client, created on first use so builds work without the key
export function stripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not set in Vercel.");
  }
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}

// What can be bought, keyed by the Stripe price lookup key created in the Dashboard/API
export const CATALOG = {
  starter: { lookupKey: "submitpro_starter_monthly", kind: "plan", name: "Starter", limit: 150 },
  team: { lookupKey: "submitpro_team_monthly", kind: "plan", name: "Team", limit: 500 },
  agency: { lookupKey: "submitpro_agency_monthly", kind: "plan", name: "Agency", limit: 1500 },
  pack50: { lookupKey: "submitpro_pack_50", kind: "pack", name: "50-submittal pack", credits: 50 },
  pack200: { lookupKey: "submitpro_pack_200", kind: "pack", name: "200-submittal pack", credits: 200 },
} as const;

export type CatalogItem = keyof typeof CATALOG;
export type PlanId = "starter" | "team" | "agency";
export type Interval = "month" | "year";

// Yearly versions of the plans: 12 months for the price of 10, paid up front.
// The submittal allowance still resets every month.
export const YEARLY_LOOKUP: Record<PlanId, string> = {
  starter: "submitpro_starter_yearly",
  team: "submitpro_team_yearly",
  agency: "submitpro_agency_yearly",
};

export function planFromLookupKey(key: string | null | undefined): PlanId | null {
  for (const id of ["starter", "team", "agency"] as const) {
    if (CATALOG[id].lookupKey === key || YEARLY_LOOKUP[id] === key) return id;
  }
  return null;
}

// Stripe Tax needs your head office address set in the Dashboard first.
// Set STRIPE_AUTOMATIC_TAX=false in Vercel to turn tax collection off.
export const AUTOMATIC_TAX = process.env.STRIPE_AUTOMATIC_TAX !== "false";
