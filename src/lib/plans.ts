// Plan cards shown on the landing page and the Billing page. Only list what the app really does.
// monthly / yearly are US dollars. Yearly = 10 months' price for 12 months (2 months free).
export const PLAN_CARDS = [
  {
    id: "payg",
    monthly: null,
    yearly: null,
    name: "Pay as you go",
    price: "$0.50",
    unit: "each",
    who: "Try it with no commitment",
    perks: ["10 free submittals to start", "Then prepaid packs from $25", "Packs don't expire while your account is open"],
    popular: false,
  },
  {
    id: "starter",
    monthly: 39,
    yearly: 390,
    name: "Starter",
    price: "$39",
    unit: "a month",
    who: "One recruiter",
    perks: ["150 submittals a month", "Your agency name and logo", "Saved job descriptions"],
    popular: false,
  },
  {
    id: "team",
    monthly: 99,
    yearly: 990,
    name: "Team",
    price: "$99",
    unit: "a month",
    who: "Small teams",
    perks: [
      "500 submittals a month, shared",
      "Up to 10 recruiters, each with a login",
      "One agency name and logo for all",
      "Shared library of job descriptions",
    ],
    popular: true,
  },
  {
    id: "agency",
    monthly: 199,
    yearly: 1990,
    name: "Agency",
    price: "$199",
    unit: "a month",
    who: "Growing agencies",
    perks: ["1,500 submittals a month, shared", "Up to 20 recruiters", "Admin view of usage by recruiter", "Priority support"],
    popular: false,
  },
] as const;

// Label on the highlighted plan. Describes who it suits, not a sales claim.
export const HIGHLIGHT_BADGE = "Best for small teams";

export const YEARLY_BADGE = "2 months free";

// "$32.50": the monthly cost of a yearly plan, rounded to cents
export function perMonth(yearly: number): string {
  const v = yearly / 12;
  return `$${Number.isInteger(v) ? v : v.toFixed(2)}`;
}
export function money(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}
