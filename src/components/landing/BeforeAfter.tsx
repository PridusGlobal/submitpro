"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import s from "./landing.module.css";

// Same candidate, two ways. As the section scrolls up, the hand-made draft blurs back and the
// structured SubmitPro version settles into place.
const MESSY = [
  { w: 62, h: true },
  { w: 96 },
  { w: 88, mark: true },
  { w: 74 },
  { w: 92 },
  { w: 40, h: true, gap: true },
  { w: 98 },
  { w: 81, mark: true },
  { w: 67 },
  { w: 90 },
  { w: 55, strike: true },
];

const AFTER = [
  ["Why this candidate", "A short fit summary in plain English"],
  ["Requirements match", "Every must-have marked Met, Partial or Gap"],
  ["Skills and experience", "Only what the resume actually says"],
  ["Your agency's name and logo", "Contact details hidden with one switch"],
];

export default function BeforeAfter() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 45%"] });
  const beforeOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.55]);
  const beforeRotate = useTransform(scrollYProgress, [0, 1], [0, -2.2]);
  const beforeBlur = useTransform(scrollYProgress, [0, 1], ["blur(0px)", "blur(0.6px)"]);
  const afterY = useTransform(scrollYProgress, [0, 1], [48, 0]);

  return (
    <div ref={ref} className={s.ba}>
      <motion.div
        className={`${s.baCard} ${s.baBefore}`}
        style={reduce ? undefined : { opacity: beforeOpacity, rotate: beforeRotate, filter: beforeBlur }}
      >
        <div className={s.baTop}>
          <strong>By hand</strong>
          <span className={s.baTime}>15–20 min</span>
        </div>
        <div className={s.messy} aria-hidden="true">
          {MESSY.map((l, i) => (
            <i
              key={i}
              className={`${l.h ? s.mH : ""} ${l.mark ? s.mMark : ""} ${l.gap ? s.mGapTop : ""} ${l.strike ? s.mStrike : ""}`}
              style={{ width: `${l.w}%` }}
            />
          ))}
          <span className={s.sticky}>remove phone + email!!</span>
        </div>
        <p className={s.baFoot}>
          A 4-page resume, the job description in another tab, and a client template to copy into. Every recruiter
          writes it a little differently.
        </p>
      </motion.div>

      <motion.div
        className={`${s.baCard} ${s.baAfter}`}
        style={reduce ? undefined : { y: afterY }}
      >
        <div className={s.baTop}>
          <strong>With SubmitPro</strong>
          <span className={`${s.baTime} ${s.baTimeFast}`}>about 30 sec</span>
        </div>
        <ul className={s.afterList}>
          {AFTER.map(([t, d], i) => (
            <li key={t} data-reveal style={{ ["--d" as string]: `${0.15 + i * 0.1}s` }}>
              <span className={s.tick} aria-hidden="true">
                <svg viewBox="0 0 16 16" width="12" height="12">
                  <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span>
                <strong>{t}</strong>
                <em>{d}</em>
              </span>
            </li>
          ))}
        </ul>
        <p className={s.baFoot}>The same structure from every recruiter, ready for the client email or your ATS.</p>
      </motion.div>
    </div>
  );
}
