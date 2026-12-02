"use client";

import { useEffect, useState } from "react";
import type { Submittal } from "@/lib/submittal";

const STATUS_LABEL = { met: "Met", partial: "Partial", gap: "Gap" } as const;

export default function SubmittalBuilder() {
  const [agency, setAgency] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Submittal | null>(null);

  // Remember the agency name on this browser
  useEffect(() => {
    try {
      const saved = localStorage.getItem("submitpro-agency");
      // Read after mount so server and browser render the same first frame
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setAgency(saved);
    } catch {}
  }, []);

  // The PDF file name the browser suggests comes from the page title
  useEffect(() => {
    document.title = result
      ? `Submittal - ${result.candidate_name}${agency ? ` - ${agency}` : ""}`
      : "SubmitPro — New submittal";
  }, [result, agency]);

  function saveAgency(value: string) {
    setAgency(value);
    try {
      localStorage.setItem("submitpro-agency", value);
    } catch {}
  }

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setResult(null);
    const body = new FormData();
    body.set("jd", jd);
    if (file) body.set("resume", file);
    else body.set("resumeText", resumeText);
    try {
      const res = await fetch("/api/submittal", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setResult(data.submittal);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div>
        <div className="toolbar no-print">
          <button className="btn" onClick={() => window.print()}>
            Download PDF
          </button>
          <button className="btn ghost" onClick={() => navigator.clipboard.writeText(asText(result, agency))}>
            Copy as text
          </button>
          <button className="btn ghost" onClick={() => setResult(null)}>
            New submittal
          </button>
          <span className="hint">Tip: in the print window, choose &quot;Save as PDF&quot;.</span>
        </div>
        {(result.fit_rating === "Weak fit" || result.fit_rating === "Partial fit") && (
          <div className={`fit-warning no-print ${result.fit_rating === "Weak fit" ? "weak" : ""}`}>
            <strong>{result.fit_rating}:</strong> this candidate meets {result.musts_met} of {result.musts_total}{" "}
            must-haves. Consider whether to submit, and read your private notes below first. (This box is not printed.)
          </div>
        )}
        <SubmittalView s={result} agency={agency} />
        {result.recruiter_notes.length > 0 && (
          <div className="notes no-print">
            <h3>Private notes for you (not printed)</h3>
            <ul>
              {result.recruiter_notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  return (
    <form className="builder" onSubmit={generate}>
      <h1>New submittal</h1>
      <p className="sub-small">Upload a resume and paste the job description. It takes about 30 seconds.</p>

      <label>
        Your agency name (shown on the submittal)
        <input value={agency} onChange={(e) => saveAgency(e.target.value)} placeholder="e.g. Pridus Global" />
      </label>

      <label>
        Resume (PDF or Word)
        <input type="file" accept=".pdf,.docx,.txt" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      {!file && (
        <label>
          …or paste the resume text
          <textarea rows={6} value={resumeText} onChange={(e) => setResumeText(e.target.value)} />
        </label>
      )}

      <label>
        Job description
        <textarea rows={10} required value={jd} onChange={(e) => setJd(e.target.value)} />
      </label>

      {error && <p className="error">{error}</p>}

      <button className="btn" type="submit" disabled={loading}>
        {loading ? "Writing the submittal… (about 30 seconds)" : "Create submittal"}
      </button>
    </form>
  );
}

function SubmittalView({ s, agency }: { s: Submittal; agency: string }) {
  return (
    <article className="paper">
      <header className="paper-head">
        <div>
          <div className="paper-agency">{agency || "Candidate submittal"}</div>
          <h2>{s.candidate_name}</h2>
          <div className="paper-headline">{s.headline}</div>
        </div>
        <div className={`fit fit-${s.fit_rating.split(" ")[0].toLowerCase()}`}>
          {s.fit_rating}
          <small>
            {s.musts_met} of {s.musts_total} must-haves
          </small>
        </div>
      </header>

      <section>
        <h3>Why this candidate</h3>
        <p>{s.why_this_candidate}</p>
      </section>

      <section>
        <h3>Requirements match</h3>
        <table className="req">
          <tbody>
            {s.requirements.map((r, i) => (
              <tr key={i}>
                <td className={`status status-${r.status}`}>{STATUS_LABEL[r.status]}</td>
                <td>
                  <strong>{r.requirement}</strong>
                  <div className="evidence">{r.evidence}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h3>Skills</h3>
        <dl className="skills">
          {s.skills.map((g, i) => (
            <div key={i}>
              <dt>{g.category}</dt>
              <dd>{g.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h3>Relevant experience</h3>
        {s.experience.map((x, i) => (
          <div className="role" key={i}>
            <div className="role-head">
              <strong>
                {x.title}, {x.company}
              </strong>
              <span>{x.dates}</span>
            </div>
            <ul>
              {x.highlights.map((h, j) => (
                <li key={j}>{h}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {(s.education.length > 0 || s.certifications.length > 0) && (
        <section className="two-col">
          {s.education.length > 0 && (
            <div>
              <h3>Education</h3>
              <ul>
                {s.education.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          )}
          {s.certifications.length > 0 && (
            <div>
              <h3>Certifications</h3>
              <ul>
                {s.certifications.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <footer className="paper-foot">
        Submitted by {agency || "your agency"} · Contact details available on request
      </footer>
    </article>
  );
}

function asText(s: Submittal, agency: string) {
  const lines = [
    `${s.candidate_name} — ${s.headline}`,
    `${s.fit_rating} (${s.musts_met} of ${s.musts_total} must-haves)`,
    "",
    "WHY THIS CANDIDATE",
    s.why_this_candidate,
    "",
    "REQUIREMENTS MATCH",
    ...s.requirements.map((r) => `- [${STATUS_LABEL[r.status]}] ${r.requirement}: ${r.evidence}`),
    "",
    "SKILLS",
    ...s.skills.map((g) => `- ${g.category}: ${g.items.join(", ")}`),
    "",
    "RELEVANT EXPERIENCE",
    ...s.experience.flatMap((x) => [`${x.title}, ${x.company} (${x.dates})`, ...x.highlights.map((h) => `  - ${h}`)]),
  ];
  if (s.education.length) lines.push("", "EDUCATION", ...s.education.map((e) => `- ${e}`));
  if (s.certifications.length) lines.push("", "CERTIFICATIONS", ...s.certifications.map((c) => `- ${c}`));
  lines.push("", `Submitted by ${agency || "our agency"}`);
  return lines.join("\n");
}
