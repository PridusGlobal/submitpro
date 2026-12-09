import Link from "next/link";
import Logo from "@/components/Logo";
import { SiteFooter } from "@/components/LegalPage";
import ScrollReveal from "@/components/ScrollReveal";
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

      <section className="band">
        <div className="wrap">
          <h2 className="h2-left">Formatting doesn&apos;t win interviews. Fit does.</h2>
          <p className="lead-left">
            Every submittal means rewriting a resume, drafting a summary and scrubbing contact details. Here&apos;s the
            same candidate, before and after.
          </p>
          <div className="ba">
            <div className="ba-card" data-reveal>
              <div className="ba-top">
                <strong>By hand</strong>
                <span>15–20 minutes</span>
              </div>
              <div className="ba-lines" aria-hidden="true">
                <i className="h" style={{ width: "58%" }} />
                <i style={{ width: "94%" }} />
                <i style={{ width: "86%" }} />
                <i className="hl" style={{ width: "72%" }} />
                <i style={{ width: "90%" }} />
                <i className="h gap-top" style={{ width: "44%" }} />
                <i style={{ width: "96%" }} />
                <i className="hl" style={{ width: "80%" }} />
                <i style={{ width: "66%" }} />
              </div>
              <p className="ba-foot">
                A 4-page resume, the job description in another tab and a client template to copy into. Contact details
                to remove by hand.
              </p>
            </div>
            <div className="ba-card after" data-reveal style={{ ["--d" as string]: "0.15s" }}>
              <div className="ba-top">
                <strong>With SubmitPro</strong>
                <span>About 30 seconds</span>
              </div>
              <ul className="ba-list">
                <li>
                  <span><strong>Why this candidate:</strong> a short fit summary in plain English</span>
                </li>
                <li>
                  <span><strong>Requirements match:</strong> every must-have marked Met, Partial or Gap</span>
                </li>
                <li>
                  <span><strong>Key skills and experience</strong>, only what the resume actually says</span>
                </li>
                <li>
                  <span><strong>Your agency&apos;s name and logo</strong>, contact details hidden with one switch</span>
                </li>
              </ul>
              <p className="ba-foot">Download as PDF or copy as text, ready for the client email or your ATS.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="how">
        <div className="wrap">
          <h2 className="h2-left" style={{ marginBottom: 44 }}>How it works</h2>
          <ol className="steps-line" data-reveal>
            <li>
              <b>1</b>
              <h3>Upload the resume</h3>
              <p>PDF or Word, in any layout.</p>
            </li>
            <li>
              <b>2</b>
              <h3>Paste the job description</h3>
              <p>SubmitPro picks out the must-haves and checks the candidate against each one.</p>
            </li>
            <li>
              <b>3</b>
              <h3>Send a branded submittal</h3>
              <p>Fit summary, requirements matched and gaps flagged, under your logo.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="founder">
        <div className="wrap">
          <figure data-reveal>
            <blockquote>
              &ldquo;I&apos;ve spent 15 years recruiting for US clients. The submittal was always the part I dreaded:
              important, repetitive and never quite consistent. I built SubmitPro to do that part properly, and to flag
              gaps instead of hiding them.&rdquo;
            </blockquote>
            <figcaption>
              <strong>Nithin Maganahalli</strong>, founder. Recruiting across the US, UK, India and Dubai.
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="pricing">
        <div className="wrap">
          <h2 className="h2-left">Pricing</h2>
          <p className="lead-left">Every account starts with 10 free submittals and no card. Sales tax is added where it applies.</p>
          <div className="price-panel">
            {plans.map((p) => (
              <div key={p.name} className={`price-col${p.popular ? " pop" : ""}`}>
                <div className="price-col-head">
                  <h3>{p.name}</h3>
                  {p.popular && <span className="tag">Most popular</span>}
                </div>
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

      <section id="faq" className="band">
        <div className="wrap faq-wrap">
          <h2 className="h2-left">Questions recruiters ask</h2>
          <div className="faq">
            {FAQ.map((f) => (
              <details key={f.q} className="faq-item">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="final">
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
      <ScrollReveal />
    </>
  );
}
