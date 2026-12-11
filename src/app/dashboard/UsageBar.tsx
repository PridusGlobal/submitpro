"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Allowance = {
  plan: string | null;
  planName: string;
  status: string | null;
  planLimit: number;
  planUsed: number;
  periodEnd: number | null;
  resetsAt: number | null;
  freeLeft: number;
  packCredits: number;
  remaining: number;
};

// Small strip at the top of the dashboard: plan, what's left, link to billing
export default function UsageBar({ refreshKey }: { refreshKey: number }) {
  const [a, setA] = useState<Allowance | null>(null);
  const [payer, setPayer] = useState<"user" | "org">("user");
  const [team, setTeam] = useState<{ name: string; isAdmin: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/billing/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.allowance) {
          setA(d.allowance);
          setPayer(d.payer === "org" ? "org" : "user");
          setTeam(d.team ?? null);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  if (!a) return null;

  const pastDue = a.status === "past_due" || a.status === "unpaid";
  let main: string;
  if (payer === "org" && team) {
    main = a.plan
      ? `${team.name} · ${a.planName} plan · ${a.planUsed} of ${a.planLimit} team submittals used this month`
      : `${team.name} · team prepaid submittals`;
  } else if (a.plan) {
    main = `${a.planName} plan · ${a.planUsed} of ${a.planLimit} submittals used this month`;
  } else {
    main = `Free · ${a.freeLeft} of 10 free submittals left${team ? " (your personal allowance)" : ""}`;
  }
  // Recruiters on a team can't change billing; admins and solo users can
  const canManage = !team || team.isAdmin;

  return (
    <div className={`usage-bar no-print${a.remaining <= 3 || pastDue ? " low" : ""}`}>
      <span>
        <strong>{main}</strong>
        {a.packCredits > 0 && <> · {a.packCredits} prepaid submittals left</>}
        {a.resetsAt && <> · resets {new Date(a.resetsAt * 1000).toLocaleDateString()}</>}
        {pastDue && <> · <strong>payment failed: please update your card</strong></>}
      </span>
      {canManage && (
        <Link href="/dashboard/billing" className="usage-link">
          {a.plan ? "Plans & billing" : "Upgrade"}
        </Link>
      )}
    </div>
  );
}
