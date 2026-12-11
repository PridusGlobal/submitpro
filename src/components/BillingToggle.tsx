"use client";

import { YEARLY_BADGE } from "@/lib/plans";

// Monthly / Yearly switch shown above the plans. Yearly is the default.
export default function BillingToggle({ yearly, onChange }: { yearly: boolean; onChange: (y: boolean) => void }) {
  return (
    <>
    <div className="bill-toggle" role="group" aria-label="Billing period">
      <button type="button" aria-pressed={!yearly} className={!yearly ? "on" : ""} onClick={() => onChange(false)}>
        Monthly
      </button>
      <button type="button" aria-pressed={yearly} className={yearly ? "on" : ""} onClick={() => onChange(true)}>
        Yearly <span className="save-pill">{YEARLY_BADGE}</span>
      </button>
    </div>
    <p className="renew-note">
      Plans renew automatically each {yearly ? "year" : "month"} until you cancel. Cancel any time from Billing and keep
      access until the end of the period you paid for. Unused monthly submittals don&apos;t roll over. Sales tax is added
      where it applies.
    </p>
    </>
  );
}
