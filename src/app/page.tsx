import Link from "next/link";
import Logo from "@/components/Logo";

const plans = [
  {
    name: "Pay as you go",
    price: "$0.50",
    unit: "each",
    who: "Try it with no commitment",
    perks: ["10 free submittals to start", "Then prepaid packs from $25", "Credits never expire"],
  },
  {
    name: "Starter",
    price: "$39",
    unit: "a month",
    who: "One recruiter",
    perks: ["150 submittals a month", "Your agency branding", "Job-match analysis"],
  },
  {
    name: "Team",
    price: "$99",
    unit: "a month",
    who: "Small teams",
    perks: ["500 submittals a month", "Unlimited seats", "Saved job descriptions"],
    popular: true,
  },
  {
    name: "Agency",
    price: "$199",
    unit: "a month",
    who: "Growing agencies",
    perks: ["1,500 submittals a month", "Admin controls", "Priority support"],
  },
];

// The hero shows the product doing its one job: checking a candidate against the role
const previewRows = [
  { req: "5+ years AEM development", status: "met", note: "8 years across retail and banking" },
  { req: "Java, Sling, OSGi, JCR", status: "met", note: "Sling Models and OSGi services in production" },
  { req: "AEM as a Cloud Service", status: "met", note: "Led a cloud migration in 2024" },
  { req: "Adobe Certified Expert", status: "gap", note: "Not on the resume. Confirm before sending." },
];

export default function Home() {
  return (
    <>
      <nav className="nav">
        <div className="wrap nav-inner">
          <Logo />
          <div className="nav-links">
            <Link href="/sign-in" className="nav-signin">
              Sign in
            </Link>
            <Link className="btn small" href="/sign-up">
              Start free
            </Link>
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>Submittals that win the interview, written in 30 seconds.</h1>
            <p className="sub">
              Upload a resume and paste the job description. SubmitPro checks the candidate against every requirement,
              flags gaps honestly, strips contact details and puts your agency&apos;s name on it.
            </p>
            <div className="cta-row">
              <Link className="btn" href="/sign-up">
                Create your first submittal free
              </Link>
              <a className="btn ghost" href="#how">
                See how it works
              </a>
            </div>
            <p className="fine">10 free submittals, no card needed. Built by a recruiter with 15 years in US staffing.</p>
          </div>

          <figure className="preview glass" aria-label="Example of a SubmitPro submittal">
            <div className="preview-head">
              <div>
                <div className="preview-name">Priya S.</div>
                <div className="preview-role">Senior AEM Developer, New York</div>
              </div>
              <div className="preview-fit">
                Strong fit
                <span>3 of 4 must-haves</span>
              </div>
            </div>
            <ul className="preview-rows">
              {previewRows.map((r, i) => (
                <li key={r.req} className="preview-row" style={{ animationDelay: `${0.35 + i * 0.28}s` }}>
                  <span className={`chip ${r.status}`}>{r.status === "met" ? "Met" : "Gap"}</span>
                  <span>
                    <strong>{r.req}</strong>
                    <em>{r.note}</em>
                  </span>
                </li>
              ))}
            </ul>
            <figcaption>Sample submittal for a made-up candidate</figcaption>
          </figure>
        </div>
      </header>

      <section>
        <div className="wrap">
          <h2>Formatting doesn&apos;t win interviews. Fit does.</h2>
          <p className="lead">
            Every submittal means rewriting a resume, drafting a summary and scrubbing contact details. SubmitPro does
            all of that and shows the client why the candidate fits.
          </p>
          <div className="stats">
            <div className="stat">
              <b>15–20 min</b>
              <span>spent on each submittal by hand</span>
            </div>
            <div className="stat">
              <b>5+ hrs</b>
              <span>lost per recruiter, every week</span>
            </div>
            <div className="stat">
              <b>30 sec</b>
              <span>with SubmitPro</span>
            </div>
          </div>
        </div>
      </section>

      <section id="how">
        <div className="wrap">
          <h2>How it works</h2>
          <p className="lead">Three steps in any browser. Nothing to install.</p>
          <ol className="steps">
            <li className="glass">
              <h3>Upload the resume</h3>
              <p>PDF or Word, in any layout.</p>
            </li>
            <li className="glass">
              <h3>Paste the job description</h3>
              <p>SubmitPro picks out the must-haves and checks the candidate against each one.</p>
            </li>
            <li className="glass">
              <h3>Send a branded submittal</h3>
              <p>Fit summary, requirements matched, gaps flagged and contact details removed, under your logo.</p>
            </li>
          </ol>
        </div>
      </section>

      <section id="pricing">
        <div className="wrap">
          <h2>Simple pricing</h2>
          <p className="lead">Start free and upgrade when your team is hooked. Sales tax is added where it applies.</p>
          <div className="grid four">
            {plans.map((p) => (
              <div key={p.name} className={`price-card glass${p.popular ? " pop" : ""}`}>
                {p.popular && <span className="badge">Most popular</span>}
                <h3>{p.name}</h3>
                <div className="amt">
                  {p.price}
                  <small>{p.unit}</small>
                </div>
                <span className="who">{p.who}</span>
                <ul>
                  {p.perks.map((perk) => (
                    <li key={perk}>{perk}</li>
                  ))}
                </ul>
                <Link className={`btn${p.popular ? "" : " ghost"}`} href="/sign-up">
                  Start free
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="final glass">
            <h2>Try it on your next submittal</h2>
            <p>10 free submittals and no card. If it doesn&apos;t save you time, you&apos;ve lost nothing.</p>
            <Link className="btn" href="/sign-up">
              Start free
            </Link>
            <p className="fine">Questions? Email nithin@pridusglobal.com</p>
          </div>
        </div>
      </section>

      <footer className="site-foot">
        <div className="wrap">© 2026 SubmitPro, a Pridus Global product</div>
      </footer>
    </>
  );
}
