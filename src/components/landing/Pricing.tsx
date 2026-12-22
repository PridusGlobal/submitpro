"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { HIGHLIGHT_BADGE, PLAN_CARDS, YEARLY_BADGE, money, perMonth } from "@/lib/plans";
import s from "./landing.module.css";

// Four plans with a Monthly / Yearly switch (yearly first). Facts come from lib/plans, same as Billing.
export default function Pricing() {
  const [yearly, setYearly] = useState(true);
  const reduce = useReducedMotion();
  const [switched, setSwitched] = useState(false); // animate prices only after the visitor changes the period
  return (
    <>
      <div className={s.billSwitch} role="group" aria-label="Billing period">
        {[false, true].map((y) => (
          <button key={String(y)} type="button" aria-pressed={yearly === y} onClick={() => {
              setYearly(y);
              setSwitched(true);
            }}>
            {yearly === y && (
              <motion.span layoutId="billPill" className={s.billPill} transition={{ type: "spring", stiffness: 420, damping: 34 }} />
            )}
            <span className={s.billText}>
              {y ? "Yearly" : "Monthly"}
              {y && <span className={s.save}>{YEARLY_BADGE}</span>}
            </span>
          </button>
        ))}
      </div>

      <div className={s.plans}>
        {PLAN_CARDS.map((p, i) => (
          <motion.div
            key={p.id}
            className={`${s.plan} ${p.popular ? s.planPop : ""}`}
            data-reveal
            style={{ ["--d" as string]: `${i * 0.08}s` }}
            whileHover={reduce ? undefined : { y: -6 }}
          >
            <div className={s.planHead}>
              <h3>{p.name}</h3>
              {p.popular && <span className={s.planTag}>{HIGHLIGHT_BADGE}</span>}
            </div>
            <span className={s.planWho}>{p.who}</span>

            <div className={s.price}>
              {p.monthly && p.yearly ? (
                <>
                  <motion.span key={yearly ? "y" : "m"} initial={reduce || !switched ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={s.amt}>
                    {yearly ? perMonth(p.yearly) : money(p.monthly)}
                  </motion.span>
                  <small>a month</small>
                </>
              ) : (
                <>
                  <span className={s.amt}>{p.price}</span>
                  <small>{p.unit}</small>
                </>
              )}
            </div>
            <span className={s.billNote}>
              {p.monthly && p.yearly ? (
                yearly ? (
                  <>
                    {money(p.yearly)} billed yearly · <b>save {money(p.monthly * 12 - p.yearly)}</b>
                  </>
                ) : (
                  "Billed monthly. Cancel any time."
                )
              ) : (
                "No subscription needed"
              )}
            </span>

            <ul className={s.perks}>
              {p.perks.map((perk) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>
            <Link className={`${s.btn} ${p.popular ? s.btnPrimary : s.btnGhost} ${s.planBtn}`} href="/sign-up">
              <span className={s.btnLabel}>Start with 10 free submittals</span>
            </Link>
          </motion.div>
        ))}
      </div>

      <p className={s.renew}>
        Every plan starts with 10 free submittals and no card. Plans renew automatically each {yearly ? "year" : "month"} until
        you cancel, and you keep access until the end of the period you paid for. Unused monthly submittals don&apos;t roll
        over. Packs don&apos;t expire while your account is open. Sales tax is added where it applies.
      </p>
    </>
  );
}
