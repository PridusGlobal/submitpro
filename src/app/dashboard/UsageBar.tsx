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
  freeLeft: number;
  packCredits: number;
  remaining: number;
};

// Small strip at the top of the dashboard: plan, what's left, link to billing
export default function UsageBar({ refreshKey }: { refreshKey: number }) {
  const [a, setA] = useState<Allowance | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/billing/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.allowance) setA(d.allowance);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  if (!a) return null;

  const pastDue = a.status === "past_due" || a.status === "unpaid";
  let main: string;
  if (a.plan) {
    main = `${a.planName} plan · ${a.planUsed} of ${a.planLimit} submittals used this month`;
  } else {
    main = `Free · ${a.freeLeft} of 10 free submittals left`;
  }

  return (
    <div className={`usage-bar no-print${a.remaining <= 3 || pastDue ? " low" : ""}`}>
      <span>
        <strong>{main}</strong>
        {a.packCredits > 0 && <> · {a.packCredits} pack credits</>}
        {a.periodEnd && <> · renews {new Date(a.periodEnd * 1000).toLocaleDateString()}</>}
        {pastDue && <> · <strong>payment failed: please update your card</strong></>}
      </span>
      <Link href="/dashboard/billing" className="usage-link">
        {a.plan ? "Plans & billing" : "Upgrade"}
      </Link>
    </div>
  );
}
