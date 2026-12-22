"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import s from "./landing.module.css";

// Six capabilities, each shown as a small piece of the real interface rather than an icon.
export default function Features() {
  return (
    <div className={s.features}>
      <Card wide title="Honest gap flagging" text="If the job asks for something the resume doesn't show, SubmitPro marks it as a gap and tells you what to confirm. It doesn't fill it in.">
        <div className={s.gapDemo}>
          <div className={s.gapRow}>
            <span className={`${s.badge} ${s.gap}`}>Gap</span>
            <strong>Adobe Certified Expert</strong>
          </div>
          <div className={s.gapNote}>
            <span>Note for you, not the client</span>
            Not on the resume. Ask Emily whether she holds the certification before sending.
          </div>
        </div>
      </Card>

      <Card title="Your agency's name and logo" text="Every submittal goes out under your brand, the same way from every recruiter.">
        <div className={s.brandDemo}>
          <span className={s.agencyMark} aria-hidden="true">N</span>
          <span>
            <strong>Northbridge Staffing</strong>
            <em>Candidate submittal · Senior AEM Developer</em>
          </span>
        </div>
      </Card>

      <Card title="Contact details, your call" text="One switch hides the candidate's phone and email, so the client comes back through you.">
        <ContactToggle />
      </Card>

      <Card title="PDF, Word or text" text="Download an editable Word file, a PDF, or copy it straight into an email or your ATS.">
        <div className={s.exportDemo}>
          {["PDF", "Word", "Copy text"].map((t, i) => (
            <motion.span key={t} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 18 }} style={{ ["--i" as string]: i }}>
              {t}
            </motion.span>
          ))}
        </div>
      </Card>

      <Card title="Saved job descriptions" text="Paste a JD once and reuse it for every candidate you send on that role.">
        <ul className={s.jdDemo}>
          <li>Senior AEM Developer <span>Northwind Bank</span></li>
          <li>Salesforce Admin <span>Hale Retail</span></li>
          <li>Data Engineer, Azure <span>Coastline Health</span></li>
        </ul>
      </Card>

      <Card full title="Built for teams" text="On Team and Agency plans, each recruiter gets a login and shares one allowance and JD library.">
        <div className={s.teamDemo}>
          {["AK", "RS", "JM", "PT"].map((n, i) => (
            <span key={n} style={{ ["--i" as string]: i }}>{n}</span>
          ))}
          <em>4 recruiters · 312 of 500 used this month</em>
        </div>
      </Card>
    </div>
  );
}

function Card({ title, text, children, wide, full }: { title: string; text: string; children: React.ReactNode; wide?: boolean; full?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      className={`${s.feature} ${wide ? s.featureWide : ""} ${full ? s.featureFull : ""}`}
      data-reveal
      whileHover={reduce ? undefined : { y: -4 }}
    >
      <div className={s.featureDemo}>{children}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </motion.article>
  );
}

function ContactToggle() {
  const [hidden, setHidden] = useState(true);
  return (
    <div className={s.contactDemo}>
      <button
        type="button"
        role="switch"
        aria-checked={hidden}
        className={`${s.switch} ${hidden ? s.switchOn : ""}`}
        onClick={() => setHidden((h) => !h)}
      >
        <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} />
      </button>
      <span className={s.switchLabel}>Hide contact details</span>
      <div className={s.contactLines}>
        <span>Emily R.</span>
        <span className={hidden ? s.redacted : ""}>{hidden ? "Phone hidden" : "(212) 555-0147"}</span>
        <span className={hidden ? s.redacted : ""}>{hidden ? "Email hidden" : "emily.r@example.com"}</span>
      </div>
    </div>
  );
}
