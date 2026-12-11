"use client";

import { track } from "@vercel/analytics";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PLAN_CARDS, HIGHLIGHT_BADGE } from "@/lib/plans";
import BillingToggle from "@/components/BillingToggle";
import PlanPrice from "@/components/PlanPrice";

type Allowance = {
  plan: string | null;
  planName: string;
  status: string | null;
  planLimit: number;
  planUsed: number;
  periodEnd: number | null;
  interval: "month" | "year" | null;
  resetsAt: number | null;
  freeLeft: number;
  packCredits: number;
};

type Status = {
  allowance: Allowance;
  payer: "user" | "org";
  team: { name: string; isAdmin: boolean } | null;
  teamAllowance: Allowance | null;
  hasCustomer: boolean;
};

const PACKS = [
  { id: "pack50", name: "50 submittals", price: "$25" },
  { id: "pack200", name: "200 submittals", price: "$100" },
];

export default function BillingPanel() {
  const [st, setSt] = useState<Status | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [yearly, setYearly] = useState(true);

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("status");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the return URL
    if (status === "success") setNotice("Payment received, thank you! Your account updates within a few seconds.");
    else if (status === "cancelled") setNotice("Checkout was cancelled. You have not been charged.");
    if (status === "success") track("Purchase Completed");

    const load = () =>
      fetch("/api/billing/status")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.allowance) setSt(d);
        })
        .catch(() => {});
    load();
    // After returning from Stripe, the webhook may take a moment: refresh once more
    if (status === "success") {
      const t = setTimeout(load, 4000);
      return () => clearTimeout(t);
    }
  }, []);

  async function go(path: string, item?: string, opts: { yearly?: boolean } = {}) {
    setError("");
    setBusy(item ?? path);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item ? { item, ...opts } : {}),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Something went wrong.");
      // Only ever send people to Stripe's own checkout and billing pages
      const host = new URL(data.url).hostname;
      if (!/(^|\.)stripe\.com$/.test(host)) throw new Error("Unexpected payment page. Please contact support.");
      if (path.includes("checkout")) track("Checkout Started", { item: item ?? "", yearly: opts.yearly ? "yes" : "no" });
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(null);
    }
  }

  const team = st?.team ?? null;
  const canManage = !team || team.isAdmin;
  // On a team, this page manages the team's plan; otherwise the person's
  const a = team ? st?.teamAllowance : st?.allowance;
  const hasPlan = !!a?.plan;

  return (
    <div className="billing">
      <h1>Plans &amp; billing</h1>
      <p className="sub-small billing-for">
        {team ? (
          <>
            Billing for the team <strong>{team.name}</strong>. Use the switcher at the top to manage your personal
            account instead.
          </>
        ) : (
          <>Billing for your personal account. Running an agency? Team plans let several recruiters share one plan.</>
        )}
      </p>
      {notice && <p className="notice">{notice}</p>}
      {error && <p className="error">{error}</p>}
      {team && !team.isAdmin && (
        <p className="notice">Only team admins can change the team&apos;s plan or buy packs. Ask an admin on your team.</p>
      )}

      {a && (
        <div className="billing-current">
          <div>
            <div className="field-label">{team ? "Team plan" : "Current plan"}</div>
            <div className="billing-plan">{a.planName}</div>
            <div className="sub-small">
              {a.plan
                ? `${a.planUsed} of ${a.planLimit} submittals used this month${a.resetsAt ? ` · resets ${new Date(a.resetsAt * 1000).toLocaleDateString()}` : ""}${a.periodEnd ? ` · ${a.interval === "year" ? "yearly plan, renews" : "renews"} ${new Date(a.periodEnd * 1000).toLocaleDateString()}` : ""}`
                : team
                  ? "No team plan yet. Recruiters use their own allowance until you choose one."
                  : `${a.freeLeft} of 10 free submittals left`}
              {a.packCredits > 0 && ` · ${a.packCredits} prepaid submittals left`}
            </div>
          </div>
          {st?.hasCustomer && canManage && (
            <button className="btn ghost" disabled={!!busy} onClick={() => go("/api/billing/portal")}>
              {busy === "/api/billing/portal" ? "Opening…" : "Manage billing & invoices"}
            </button>
          )}
        </div>
      )}

      <h2 className="billing-h2">{hasPlan ? "Change plan" : "Choose a plan"}</h2>
      {hasPlan && canManage && (
        <p className="sub-small">To switch or cancel your plan, use Manage billing &amp; invoices above.</p>
      )}
      <BillingToggle yearly={yearly} onChange={setYearly} />
      <div className="grid four">
        {PLAN_CARDS.filter((p) => p.id !== "payg").map((p) => {
          const current = a?.plan === p.id;
          const isTeamPlan = p.id === "team" || p.id === "agency";
          let action: React.ReactNode;
          if (current) {
            action = (
              <button className="btn ghost" disabled>
                Your plan
              </button>
            );
          } else if (isTeamPlan && !team) {
            action = (
              <Link className={`btn${p.popular ? "" : " ghost"}`} href="/dashboard/team">
                Create a team first
              </Link>
            );
          } else if (!isTeamPlan && team) {
            action = (
              <button className="btn ghost" disabled title="Switch to your personal account to choose Starter">
                Personal plan only
              </button>
            );
          } else {
            action = (
              <button
                className={`btn${p.popular ? "" : " ghost"}`}
                disabled={!!busy || hasPlan || !canManage}
                onClick={() => go("/api/billing/checkout", p.id, { yearly })}
              >
                {busy === p.id ? "Opening checkout…" : hasPlan ? "Switch in Manage billing" : `Choose ${p.name}${yearly ? " yearly" : ""}`}
              </button>
            );
          }
          return (
            <div key={p.id} className={`price-card${p.popular ? " pop" : ""}`}>
              {p.popular && <span className="badge">{HIGHLIGHT_BADGE}</span>}
              <h3>{p.name}</h3>
              {p.monthly && p.yearly && <PlanPrice monthly={p.monthly} yearly={p.yearly} show={yearly ? "year" : "month"} />}
              <span className="who">{p.who} · plus tax where applicable</span>
              <ul>
                {p.perks.map((perk) => (
                  <li key={perk}>{perk}</li>
                ))}
              </ul>
              {action}
            </div>
          );
        })}
      </div>

      <h2 className="billing-h2">Pay as you go</h2>
      <p className="sub-small">
        Prepaid submittals at $0.50 each. They don&apos;t expire while your account is open and are used after any monthly allowance.{" "}
        {team ? `Packs bought here are added to ${team.name}.` : "Packs bought here are added to your personal account."}
      </p>
      <div className="packs">
        {PACKS.map((p) => (
          <button
            key={p.id}
            className="btn ghost"
            disabled={!!busy || !canManage}
            onClick={() => go("/api/billing/checkout", p.id)}
          >
            {busy === p.id ? "Opening checkout…" : `Buy ${p.name} · ${p.price}`}
          </button>
        ))}
      </div>
    </div>
  );
}
