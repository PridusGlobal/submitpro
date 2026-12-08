import Link from "next/link";
import Logo from "@/components/Logo";
import { SiteFooter } from "@/components/LegalPage";
import { PLAN_CARDS } from "@/lib/plans";
import { FAQ } from "@/lib/faq";
import { SAME_AS, SITE_NAME, SITE_TAGLINE, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";

const plans = PLAN_CARDS;

// Machine-readable facts for search engines and AI assistants. Everything here is also visible on the page.
const priceOf = (p: string) => p.replace("$", "");
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      email: SUPPORT_EMAIL,
      description: `${SITE_NAME} is an ${SITE_TAGLINE}.`,
      parentOrganization: { "@type": "Organization", name: "Pridus Global LLC" },
      sameAs: SAME_AS,
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Recruiting software",
      operatingSystem: "Web browser",
      description:
        "Turns a candidate's resume and a job description into a client-ready, branded candidate submittal for staffing agencies, checking every requirement and flagging gaps.",
      audience: { "@type": "BusinessAudience", audienceType: "US staffing and recruiting agencies" },
      publisher: { "@id": `${SITE_URL}/#org` },
      offers: plans.map((p) => ({
        "@type": "Offer",
        name: p.name,
        price: priceOf(p.price),
        priceCurrency: "USD",
        description: p.perks.join(". "),
        url: `${SITE_URL}/#pricing`,
      })),
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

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
      <script
        type="application/ld+json"
        // JSON-LD must be raw JSON; "<" is escaped so the text can never close the script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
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

      <main>
      <header className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>Submittals that win the interview, written in 30 seconds.</h1>
            <p className="sub">
              Upload a resume and paste the job description. SubmitPro checks the candidate against every requirement,
              flags gaps honestly, hides or shows contact details as you choose and puts your agency&apos;s name on it.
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
                <div className="preview-name">Emily R.</div>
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
              <p>Fit summary, requirements matched, gaps flagged and contact details shown only if you want them, under your logo.</p>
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

      <section id="faq">
        <div className="wrap">
          <h2>Questions recruiters ask</h2>
          <div className="faq">
            {FAQ.map((f) => (
              <details key={f.q} className="faq-item glass">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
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
            <p className="fine">
              Questions? Email <a href="mailto:support@submitpro.io">support@submitpro.io</a>
            </p>
          </div>
        </div>
      </section>

      </main>

      <SiteFooter />
    </>
  );
}
