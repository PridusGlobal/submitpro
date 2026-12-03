// Plan cards shown on the landing page and the Billing page. Only list what the app really does.
export const PLAN_CARDS = [
  {
    id: "payg",
    name: "Pay as you go",
    price: "$0.50",
    unit: "each",
    who: "Try it with no commitment",
    perks: ["10 free submittals to start", "Then prepaid packs from $25", "Credits never expire"],
    popular: false,
  },
  {
    id: "starter",
    name: "Starter",
    price: "$39",
    unit: "a month",
    who: "One recruiter",
    perks: ["150 submittals a month", "Your agency name and logo", "Saved job descriptions"],
    popular: false,
  },
  {
    id: "team",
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
    name: "Agency",
    price: "$199",
    unit: "a month",
    who: "Growing agencies",
    perks: ["1,500 submittals a month, shared", "Up to 20 recruiters", "Admin view of usage by recruiter", "Priority support"],
    popular: false,
  },
] as const;
