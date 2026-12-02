import Link from "next/link";

const plans = [
  {
    name: "Pay as you go",
    price: "$0.50",
    unit: "/submittal",
    who: "Try it, no commitment",
    perks: ["10 free submittals to start", "Then prepaid packs from $25", "Credits never expire"],
  },
  {
    name: "Starter",
    price: "$39",
    unit: "/mo",
    who: "1 recruiter",
    perks: ["150 submittals / month", "Your agency branding", "Job-match analysis"],
  },
  {
    name: "Team",
    price: "$99",
    unit: "/mo",
    who: "Small teams",
    perks: ["500 submittals / month", "Unlimited seats", "Saved job descriptions"],
    popular: true,
  },
  {
    name: "Agency",
    price: "$199",
    unit: "/mo",
    who: "Growing agencies",
    perks: ["1,500 submittals / month", "Admin controls", "Priority support"],
  },
];

export default function Home() {
  return (
    <>
      <nav className="nav">
        <div className="wrap nav-inner">
          <div className="logo">
            Submit<span>Pro</span>
          </div>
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
        <div className="wrap">
          <div className="pill">10 free submittals · no card needed</div>
          <h1>
            Submittals that win interviews, in <em>30 seconds</em>
          </h1>
          <p className="sub">
            Upload a resume and paste the job description. SubmitPro matches the candidate to every requirement, flags
            gaps honestly, removes contact details and brands it as yours.
          </p>
          <div className="cta-row">
            <Link className="btn" href="/sign-up">
              Create your first submittal free
            </Link>
            <a className="btn ghost" href="#how">
              See how it works
            </a>
          </div>
          <p className="fine">Built by a recruiter with 15+ years in US staffing</p>
        </div>
      </header>

      <section>
        <div className="wrap">
          <h2>Submittals are eating your recruiters&apos; week</h2>
          <p className="lead">
            Every submittal means rewriting a resume, drafting a summary, and scrubbing contact info. Formatting alone
            doesn&apos;t win the interview. Showing the client exactly why the candidate fits does.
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

      <section id="how" className="soft">
        <div className="wrap">
          <h2>How it works</h2>
          <p className="lead">Three steps. Nothing to install. It works in any browser.</p>
          <div className="grid">
            <div className="card">
              <div className="num">1</div>
              <h3>Upload the resume</h3>
              <p>PDF or Word, in any format.</p>
            </div>
            <div className="card">
              <div className="num">2</div>
              <h3>Paste the job description</h3>
              <p>SubmitPro picks out the must-haves and checks the candidate against each one.</p>
            </div>
            <div className="card">
              <div className="num">3</div>
              <h3>Send a branded submittal</h3>
              <p>Fit summary, requirements matched, gaps flagged, contact details removed, under your agency name.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="soft">
        <div className="wrap">
          <h2>Simple pricing</h2>
          <p className="lead">Start free. Upgrade when your team is hooked.</p>
          <div className="grid four">
            {plans.map((p) => (
              <div key={p.name} className={`price-card${p.popular ? " pop" : ""}`}>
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
          <div className="final">
            <h2>Try it on your next submittal</h2>
            <p>10 free submittals. No card. If it doesn&apos;t save you time, you&apos;ve lost nothing.</p>
            <Link className="btn light" href="/sign-up">
              Start free →
            </Link>
            <p className="fine">Questions? Email nithin@pridusglobal.com</p>
          </div>
        </div>
      </section>

      <footer className="site-foot">
        <div className="wrap">© 2026 SubmitPro · A Pridus Global product</div>
      </footer>
    </>
  );
}
