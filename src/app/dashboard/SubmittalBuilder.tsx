"use client";

import { useEffect, useState } from "react";
import { SAMPLE_JD, SAMPLE_RESUME } from "@/lib/sample";
import Link from "next/link";
import { useOrganization, useUser } from "@clerk/nextjs";
import { track } from "@vercel/analytics";
import type { Submittal } from "@/lib/submittal";
import UsageBar from "./UsageBar";
import WritingProgress from "./WritingProgress";
import SavedJds from "./SavedJds";

const STATUS_LABEL = { met: "Met", partial: "Partial", gap: "Gap" } as const;

export default function SubmittalBuilder() {
  const [agency, setAgency] = useState("");
  // In a team, the team's name and logo brand every submittal
  const { organization } = useOrganization();
  const { user } = useUser();

  // Count a sign-up once, the first time a brand-new account reaches the dashboard
  useEffect(() => {
    if (!user?.createdAt) return;
    const isNew = Date.now() - new Date(user.createdAt).getTime() < 15 * 60 * 1000;
    if (!isNew) return;
    try {
      if (localStorage.getItem("sp_signup_tracked")) return;
      localStorage.setItem("sp_signup_tracked", "1");
    } catch {
      // Storage blocked: still count it once for this page view
    }
    track("Sign Up");
  }, [user?.createdAt]);
  const brandName = organization ? organization.name : agency;
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Submittal | null>(null);
  const [madeWith, setMadeWith] = useState(false);
  const [limitHit, setLimitHit] = useState(false);
  const [usageKey, setUsageKey] = useState(0);

  const [showContact, setShowContact] = useState(false);
  const [logo, setLogo] = useState("");
  const [logoError, setLogoError] = useState("");
  const brandLogo = organization ? (organization.hasImage ? organization.imageUrl : "") : logo;

  // Remember the agency name and logo on this browser
  useEffect(() => {
    try {
      const saved = localStorage.getItem("submitpro-agency");
      const savedLogo = localStorage.getItem("submitpro-logo");
      // Read after mount so server and browser render the same first frame
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setAgency(saved);
      if (savedLogo) setLogo(savedLogo);
      if (localStorage.getItem("submitpro-show-contact") === "1") setShowContact(true);
    } catch {}
  }, []);

  async function chooseLogo(f: File | undefined) {
    setLogoError("");
    if (!f) return;
    if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) {
      setLogoError("Please choose a PNG, JPG, WebP or SVG image.");
      return;
    }
    if (f.size > 2 * 1024 * 1024) {
      setLogoError("That image is over 2 MB. Please use a smaller one.");
      return;
    }
    try {
      const dataUrl = await shrinkImage(f);
      setLogo(dataUrl);
      try {
        localStorage.setItem("submitpro-logo", dataUrl);
      } catch {
        setLogoError("Logo added, but this browser could not save it for next time.");
      }
    } catch {
      setLogoError("Could not read that image. Please try another file.");
    }
  }

  function removeLogo() {
    setLogo("");
    try {
      localStorage.removeItem("submitpro-logo");
    } catch {}
  }

  // The PDF file name the browser suggests comes from the page title
  useEffect(() => {
    document.title = result
      ? `Submittal - ${displayName(result, showContact)}${brandName ? ` - ${brandName}` : ""}`
      : "SubmitPro — New submittal";
  }, [result, brandName, showContact]);

  function toggleContact(on: boolean) {
    setShowContact(on);
    try {
      localStorage.setItem("submitpro-show-contact", on ? "1" : "0");
    } catch {}
  }

  function saveAgency(value: string) {
    setAgency(value);
    try {
      localStorage.setItem("submitpro-agency", value);
    } catch {}
  }

  const [wordBusy, setWordBusy] = useState(false);

  // Editable .docx copy, built in the browser. Same content and branding as the PDF.
  async function downloadWord() {
    if (!result) return;
    setWordBusy(true);
    try {
      const { buildSubmittalDocx } = await import("@/lib/submittalDocx");
      const name = displayName(result, showContact);
      const blob = await buildSubmittalDocx({
        s: result,
        agency: brandName,
        logo: brandLogo,
        name,
        contact: showContact ? contactLines(result) : [],
        showContact,
        madeWith,
        madeWithUrl: MADE_WITH_URL,
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `Submittal - ${name}${brandName ? ` - ${brandName}` : ""}.docx`.replace(/[\\/:*?"<>|]/g, "");
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      track("Word Downloaded");
    } catch {
      setError("Could not make the Word file. Please try again, or use Download PDF.");
    } finally {
      setWordBusy(false);
    }
  }

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLimitHit(false);
    setLoading(true);
    setResult(null);
    const body = new FormData();
    body.set("jd", jd);
    if (file) body.set("resume", file);
    else body.set("resumeText", resumeText);
    try {
      const res = await fetch("/api/submittal", { method: "POST", body });
      const data = await res.json();
      if (data.code === "limit_reached") setLimitHit(true);
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setResult(data.submittal);
      setMadeWith(Boolean(data.madeWith));
      setUsageKey((k) => k + 1);
      track("Submittal Created", { team: Boolean(organization) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div>
        <UsageBar refreshKey={usageKey} />
        <div className="toolbar no-print">
          <button className="btn" onClick={() => window.print()}>
            Download PDF
          </button>
          <button className="btn ghost" onClick={downloadWord} disabled={wordBusy}>
            {wordBusy ? "Preparing…" : "Download Word"}
          </button>
          <button
            className="btn ghost"
            onClick={() => navigator.clipboard.writeText(asText(result, brandName, showContact, madeWith))}
          >
            Copy as text
          </button>
          <button className="btn ghost" onClick={() => setResult(null)}>
            New submittal
          </button>
          <ContactToggle on={showContact} onChange={toggleContact} />
          <span className="hint">Tip: in the print window, choose &quot;Save as PDF&quot;. Use Word if you want to edit first.</span>
        </div>
        {error && <p className="error no-print">{error}</p>}
        {madeWith && (
          <p className="made-note no-print">
            Free submittals show a small &quot;Made using submitpro.io&quot; line at the bottom.{" "}
            <Link href="/dashboard/billing">Any plan or submittal pack removes it.</Link>
          </p>
        )}
        {(result.fit_rating === "Weak fit" || result.fit_rating === "Partial fit") && (
          <div className={`fit-warning no-print ${result.fit_rating === "Weak fit" ? "weak" : ""}`}>
            <strong>{result.fit_rating}:</strong> the resume shows {result.musts_met} of {result.musts_total}{" "}
            must-haves. Read your private notes below and check the gaps with the candidate before you send it. (This box
            is not printed.)
          </div>
        )}
        <SubmittalView s={result} agency={brandName} logo={brandLogo} showContact={showContact} madeWith={madeWith} />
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

  if (loading) return <WritingProgress />;

  return (
    <form className="builder" onSubmit={generate}>
      <UsageBar refreshKey={usageKey} />
      <h1>New submittal</h1>
      <p className="sub-small">Upload a resume and paste the job description. It takes about 30 seconds.</p>

      {organization ? (
        <div className="team-brand">
          {brandLogo && (
            // eslint-disable-next-line @next/next/no-img-element -- team logo stored by Clerk
            <img src={brandLogo} alt={`${organization.name} logo`} />
          )}
          <div>
            <div className="field-label">Shown on the submittal</div>
            <div className="team-brand-name">{organization.name}</div>
            <div className="sub-small">
              Your team&apos;s name and logo. {brandLogo ? "" : "No logo yet. "}Admins can change them on the{" "}
              <Link href="/dashboard/team">Team page</Link>.
            </div>
          </div>
        </div>
      ) : (
        <>
          <label>
            Your agency name (shown on the submittal)
            <input value={agency} onChange={(e) => saveAgency(e.target.value)} placeholder="e.g. Pridus Global" />
          </label>

          <div className="logo-field">
            <span className="field-label">Agency logo (optional, shown at the top of every submittal)</span>
            {logo ? (
              <div className="logo-preview">
                {/* eslint-disable-next-line @next/next/no-img-element -- local image saved in this browser */}
                <img src={logo} alt="Your agency logo" />
                <button type="button" className="link-btn" onClick={removeLogo}>
                  Remove
                </button>
              </div>
            ) : (
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => chooseLogo(e.target.files?.[0])}
              />
            )}
            {logoError && <p className="error">{logoError}</p>}
          </div>
        </>
      )}

      <div className="sample-try">
        <span>New here? See a full submittal with a made-up candidate. It&apos;s free and doesn&apos;t use up your submittals.</span>
        <button
          type="button"
          className="btn ghost small"
          onClick={() => {
            setFile(null);
            setResumeText(SAMPLE_RESUME);
            setJd(SAMPLE_JD);
            setError("");
          }}
        >
          Fill in a sample
        </button>
      </div>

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

      <SavedJds key={organization?.id ?? "personal"} jd={jd} onPick={setJd} />
      <label>
        Job description
        <textarea rows={10} required value={jd} onChange={(e) => setJd(e.target.value)} />
      </label>

      <ContactToggle on={showContact} onChange={toggleContact} />

      {error && (
        <p className="error">
          {error}{" "}
          {limitHit && (
            <Link href="/dashboard/billing" className="usage-link">
              See plans →
            </Link>
          )}
        </p>
      )}

      <button className="btn" type="submit" disabled={loading}>
        Create submittal
      </button>
    </form>
  );
}

// Shrink a logo so it stays small enough to keep in the browser (max 600 px wide)
function shrinkImage(f: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const src = String(reader.result);
      if (f.type === "image/svg+xml") return resolve(src);
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, 600 / img.width, 200 / img.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = src;
    };
    reader.readAsDataURL(f);
  });
}

function displayName(s: Submittal, showContact: boolean) {
  return showContact && s.full_name ? s.full_name : s.candidate_name;
}

function contactLines(s: Submittal) {
  const c = s.contact;
  return [c.email, c.phone, c.location, c.linkedin].filter(Boolean);
}

function ContactToggle({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch-track" aria-hidden="true" />
      <span className="switch-text">
        Show candidate contact details
        <small>
          {on
            ? "Full name, email, phone and LinkedIn appear on the submittal"
            : "Name shown as first name and last initial"}
        </small>
      </span>
    </label>
  );
}

function SubmittalView({
  s,
  agency,
  logo,
  showContact,
  madeWith = false,
}: {
  s: Submittal;
  agency: string;
  logo: string;
  showContact: boolean;
  madeWith?: boolean;
}) {
  const lines = showContact ? contactLines(s) : [];
  return (
    <article className="paper">
      <header className="paper-head">
        <div>
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element -- local image saved in this browser
            <img className="paper-logo" src={logo} alt={agency ? `${agency} logo` : "Agency logo"} />
          )}
          <div className="paper-agency">{agency || "Candidate submittal"}</div>
          <h2>{displayName(s, showContact)}</h2>
          <div className="paper-headline">{s.headline}</div>
          {lines.length > 0 && (
            <div className="paper-contact">
              {lines.map((l, i) => (
                <span key={i}>{l}</span>
              ))}
            </div>
          )}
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
        <h3>Work experience</h3>
        {s.experience.map((x, i) => (
          <div className="role" key={i}>
            <div className="role-head">
              <strong>
                {x.title}, {x.company}
              </strong>
              <span>{x.dates}</span>
            </div>
            {x.highlights.length > 0 && (
              <ul>
                {x.highlights.map((h, j) => (
                  <li key={j}>{h}</li>
                ))}
              </ul>
            )}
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
        <span>
          Submitted by {agency || "your agency"}
          {showContact ? "" : " · Contact details available on request"}
        </span>
        {madeWith && (
          <a className="paper-made" href={MADE_WITH_URL} target="_blank" rel="noreferrer">
            Made using submitpro.io
          </a>
        )}
      </footer>
    </article>
  );
}

const MADE_WITH_URL = "https://www.submitpro.io/?utm_source=submittal&utm_medium=badge";

function asText(s: Submittal, agency: string, showContact: boolean, madeWith = false) {
  const lines = [
    `${displayName(s, showContact)} — ${s.headline}`,
    ...(showContact && contactLines(s).length ? [contactLines(s).join(" | ")] : []),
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
    "WORK EXPERIENCE",
    ...s.experience.flatMap((x) => [`${x.title}, ${x.company} (${x.dates})`, ...x.highlights.map((h) => `  - ${h}`)]),
  ];
  if (s.education.length) lines.push("", "EDUCATION", ...s.education.map((e) => `- ${e}`));
  if (s.certifications.length) lines.push("", "CERTIFICATIONS", ...s.certifications.map((c) => `- ${c}`));
  lines.push("", `Submitted by ${agency || "our agency"}`);
  if (madeWith) lines.push("Made using submitpro.io");
  return lines.join("\n");
}
