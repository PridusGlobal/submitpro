"use client";

import { useEffect, useState } from "react";

type Allowance = {
  plan: string | null;
  planName: string;
  status: string | null;
  planLimit: number;
  planUsed: number;
  periodEnd: number | null;
  freeLeft: number;
  packCredits: number;
};

const PLANS = [
  { id: "starter", name: "Starter", price: "$39", per: "/mo", who: "1 recruiter", perks: ["150 submittals / month", "Agency branding", "Job-match analysis"] },
  { id: "team", name: "Team", price: "$99", per: "/mo", who: "Small teams", perks: ["500 submittals / month", "Unlimited seats", "Saved job descriptions"], popular: true },
  { id: "agency", name: "Agency", price: "$199", per: "/mo", who: "Growing agencies", perks: ["1,500 submittals / month", "Admin controls", "Priority support"] },
];

const PACKS = [
  { id: "pack50", name: "50 submittals", price: "$25" },
  { id: "pack200", name: "200 submittals", price: "$100" },
];

export default function BillingPanel() {
  const [a, setA] = useState<Allowance | null>(null);
  const [hasCustomer, setHasCustomer] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("status");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the return URL
    if (status === "success") setNotice("Payment received, thank you! Your account updates within a few seconds.");
    else if (status === "cancelled") setNotice("Checkout was cancelled. You have not been charged.");

    const load = () =>
      fetch("/api/billing/status")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.allowance) {
            setA(d.allowance);
            setHasCustomer(!!d.hasCustomer);
          }
        })
        .catch(() => {});
    load();
    // After returning from Stripe, the webhook may take a moment: refresh once more
    if (status === "success") {
      const t = setTimeout(load, 4000);
      return () => clearTimeout(t);
    }
  }, []);

  async function go(path: string, item?: string) {
    setError("");
    setBusy(item ?? path);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item ? { item } : {}),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Something went wrong.");
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(null);
    }
  }

  return (
    <div className="billing">
      <h1>Plans &amp; billing</h1>
      {notice && <p className="notice">{notice}</p>}
      {error && <p className="error">{error}</p>}

      {a && (
        <div className="billing-current">
          <div>
            <div className="field-label">Current plan</div>
            <div className="billing-plan">{a.planName}</div>
            <div className="sub-small">
              {a.plan
                ? `${a.planUsed} of ${a.planLimit} submittals used this month${a.periodEnd ? ` · renews ${new Date(a.periodEnd * 1000).toLocaleDateString()}` : ""}`
                : `${a.freeLeft} of 10 free submittals left`}
              {a.packCredits > 0 && ` · ${a.packCredits} pack credits`}
            </div>
          </div>
          {hasCustomer && (
            <button className="btn ghost" disabled={!!busy} onClick={() => go("/api/billing/portal")}>
              {busy === "/api/billing/portal" ? "Opening…" : "Manage billing & invoices"}
            </button>
          )}
        </div>
      )}

      <h2 className="billing-h2">{a?.plan ? "Change plan" : "Choose a plan"}</h2>
      {a?.plan && (
        <p className="sub-small">To switch or cancel your plan, use Manage billing &amp; invoices above.</p>
      )}
      <div className="grid four">
        {PLANS.map((p) => {
          const current = a?.plan === p.id;
          return (
            <div key={p.id} className={`price-card${p.popular ? " pop" : ""}`}>
              {p.popular && <span className="badge">Most popular</span>}
              <h3>{p.name}</h3>
              <div className="amt">
                {p.price}
                <small>{p.per}</small>
              </div>
              <span className="who">{p.who} · plus tax where applicable</span>
              <ul>
                {p.perks.map((perk) => (
                  <li key={perk}>{perk}</li>
                ))}
              </ul>
              <button
                className={`btn${p.popular ? "" : " ghost"}`}
                disabled={!!busy || current || !!a?.plan}
                onClick={() => go("/api/billing/checkout", p.id)}
              >
                {current ? "Your plan" : busy === p.id ? "Opening checkout…" : a?.plan ? "Switch in Manage billing" : `Choose ${p.name}`}
              </button>
            </div>
          );
        })}
      </div>

      <h2 className="billing-h2">Pay as you go</h2>
      <p className="sub-small">
        Prepaid submittals at $0.50 each. They never expire and are used after any monthly allowance.
      </p>
      <div className="packs">
        {PACKS.map((p) => (
          <button key={p.id} className="btn ghost" disabled={!!busy} onClick={() => go("/api/billing/checkout", p.id)}>
            {busy === p.id ? "Opening checkout…" : `Buy ${p.name} · ${p.price}`}
          </button>
        ))}
      </div>
    </div>
  );
}
