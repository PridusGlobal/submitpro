"use client";

import Link from "next/link";
import { useState } from "react";
import { HIGHLIGHT_BADGE, PLAN_CARDS } from "@/lib/plans";
import BillingToggle from "./BillingToggle";
import PlanPrice from "./PlanPrice";

// Pricing on the homepage, with the Monthly / Yearly switch (yearly selected first)
export default function PricingPanel() {
  const [yearly, setYearly] = useState(true);
  return (
    <>
      <BillingToggle yearly={yearly} onChange={setYearly} />
      <div className="price-panel">
        {PLAN_CARDS.map((p) => (
          <div key={p.name} className={`price-col${p.popular ? " pop" : ""}`}>
            <div className="price-col-head">
              <h3>{p.name}</h3>
              {p.popular && <span className="tag">{HIGHLIGHT_BADGE}</span>}
            </div>
            {p.monthly && p.yearly ? (
              <PlanPrice monthly={p.monthly} yearly={p.yearly} show={yearly ? "year" : "month"} />
            ) : (
              <>
                <div className="amt">
                  {p.price}
                  <small>{p.unit}</small>
                </div>
                <span className="bill-note">No subscription needed</span>
              </>
            )}
            <span className="who">{p.who}</span>
            <ul>
              {p.perks.map((perk) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>
            <Link className={`btn${p.popular ? "" : " ghost"}`} href="/sign-up">
              {p.monthly ? "Start with 10 free submittals" : "Start free"}
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}
