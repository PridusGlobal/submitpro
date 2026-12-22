import s from "./landing.module.css";

type Status = "met" | "partial" | "gap";
const ROWS: { req: string; status: Status; note: string }[] = [
  { req: "5+ years AEM development", status: "met", note: "8 years across retail and banking" },
  { req: "Java, Sling, OSGi, JCR", status: "met", note: "Sling Models and OSGi services in production" },
  { req: "AEM as a Cloud Service", status: "met", note: "Led a cloud migration in 2024" },
  { req: "Adobe Analytics", status: "partial", note: "Mentioned once, as reporting only" },
  { req: "Adobe Certified Expert", status: "gap", note: "Not on the resume. Confirm before sending." },
];
const LABEL: Record<Status, string> = { met: "Met", partial: "Partial", gap: "Gap" };
const STAGES = ["Reading resume…", "Finding the must-haves…", "Checking each one…", "Writing the summary…"];

// The hero's sample submittal. It assembles itself once, the way the real one does:
// read the resume, check each requirement, then write the fit summary.
// Pure CSS animation, so it plays before any script loads and simply shows the finished card
// when the visitor prefers reduced motion.
export default function HeroCard() {
  const met = ROWS.filter((r) => r.status === "met").length;
  return (
    <figure className={s.heroCardWrap} aria-label="Example of a SubmitPro submittal for a made-up candidate">
      <div className={s.cardHalo} aria-hidden="true" />
      <div className={s.heroCard}>
        <div className={s.cardBar}>
          <span className={s.agency}>
            <span className={s.agencyMark} aria-hidden="true">N</span>
            Northbridge Staffing
          </span>
          <span className={s.timer} aria-hidden="true">
            <span className={s.timerDot} />
            <span className={s.timerCount} />
          </span>
        </div>

        <div className={s.cardHead}>
          <div>
            <div className={s.candName}>Emily R.</div>
            <div className={s.candRole}>Senior AEM Developer · New York, NY</div>
          </div>
          <div className={s.fit}>
            Strong fit
            <span>
              {met} of {ROWS.length} must-haves met
            </span>
          </div>
        </div>

        <div className={s.stageLine} aria-hidden="true">
          <span className={s.stages}>
            {STAGES.map((t, i) => (
              <span key={t} style={{ ["--s" as string]: i }}>
                {t}
              </span>
            ))}
            <span className={s.stageDone}>Ready to send</span>
          </span>
          <span className={s.stageTrack}>
            <span className={s.stageFill} />
          </span>
        </div>

        <ul className={s.reqs}>
          {ROWS.map((r, i) => (
            <li key={r.req} className={s.req} style={{ ["--r" as string]: i }}>
              <span className={`${s.badge} ${s[r.status]}`}>{LABEL[r.status]}</span>
              <span>
                <strong>{r.req}</strong>
                <em>{r.note}</em>
              </span>
            </li>
          ))}
        </ul>

        <p className={s.summary}>
          <b>Why Emily:</b> 8 years of AEM on large retail and banking sites, including a 2024 move to AEM as a Cloud
          Service. Certification isn&apos;t on her resume, so it&apos;s flagged to confirm.
        </p>

        <div className={s.cardFoot}>
          <span className={s.pill}>Contact details hidden</span>
          <span className={s.exports}>
            <span>PDF</span>
            <span>Word</span>
            <span>Copy</span>
          </span>
        </div>
      </div>
      <figcaption className={s.caption}>Sample submittal for a made-up candidate and agency</figcaption>
    </figure>
  );
}
