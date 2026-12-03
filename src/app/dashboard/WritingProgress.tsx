"use client";

import { useEffect, useState } from "react";

// What the recruiter sees while the AI writes. The steps follow a timer,
// roughly matching how long each part usually takes.
const STEPS = [
  { at: 0, label: "Reading the resume" },
  { at: 5, label: "Finding the job's must-haves" },
  { at: 12, label: "Matching each requirement to evidence" },
  { at: 21, label: "Grouping skills and experience" },
  { at: 30, label: "Writing the summary for your client" },
  { at: 40, label: "Checking every section is complete" },
];

const ROWS = [
  { status: "met", width: 78 },
  { status: "met", width: 64 },
  { status: "partial", width: 70 },
  { status: "met", width: 56 },
  { status: "gap", width: 66 },
];

export default function WritingProgress() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const current = STEPS.reduce((acc, step, i) => (seconds >= step.at ? i : acc), 0);
  // Fills to about 92% over ~45 seconds, then waits for the real answer
  const progress = Math.min(92, Math.round(100 * (1 - Math.exp(-seconds / 18))));

  return (
    <div className="writing glass" role="status" aria-live="polite">
      <div className="writing-sheet" aria-hidden="true">
        <div className="ws-scan" />
        <div className="ws-head">
          <div className="ws-line" style={{ width: "46%" }} />
          <div className="ws-line thin" style={{ width: "68%" }} />
          <div className="ws-badge" />
        </div>
        {ROWS.map((r, i) => (
          <div className="ws-row" key={i} style={{ animationDelay: `${0.9 + i * 1.1}s` }}>
            <span className={`ws-pill ${r.status}`} />
            <div className="ws-line" style={{ width: `${r.width}%` }} />
          </div>
        ))}
      </div>

      <div className="writing-side">
        <h2>Writing your submittal</h2>
        <ol className="writing-steps">
          {STEPS.map((step, i) => (
            <li key={step.label} className={i < current ? "done" : i === current ? "active" : ""}>
              <span className="step-dot" aria-hidden="true" />
              {step.label}
            </li>
          ))}
        </ol>
        <div className="writing-bar" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="hint">
          {seconds < 45
            ? `${seconds}s · usually about 30 seconds`
            : `${seconds}s · taking a little longer to get every section right`}
        </p>
      </div>
    </div>
  );
}
