import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import ScrollReveal from "@/components/ScrollReveal";
import HeroCard from "@/components/landing/HeroCard";
import BeforeAfter from "@/components/landing/BeforeAfter";
import Features from "@/components/landing/Features";
import Pricing from "@/components/landing/Pricing";
import Faq from "@/components/landing/Faq";
import Proof from "@/components/landing/Proof";
import { MagneticLink, Reveal, SmoothScroll } from "@/components/landing/motion";
import s from "@/components/landing/landing.module.css";
import { PLAN_CARDS } from "@/lib/plans";
import { FAQ } from "@/lib/faq";
import { SAME_AS, SITE_NAME, SITE_TAGLINE, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";

// The homepage names itself as the main address. Set here, not in the layout, so other pages don't inherit it.
export const metadata: Metadata = { alternates: { canonical: "/" } };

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

export default function Home() {
  return (
    <div className={s.page}>
      <script
        type="application/ld+json"
        // JSON-LD must be raw JSON; "<" is escaped so the text can never close the script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <SmoothScroll />

      <nav className={s.nav}>
        <div className={`${s.wrap} ${s.navInner}`}>
          <Logo />
          <div className={s.navLinks}>
            <a href="#how" className={s.navLink}>How it works</a>
            <a href="#pricing" className={s.navLink}>Pricing</a>
            <Link href="/sign-in" className={s.navLink}>Sign in</Link>
            <MagneticLink href="/sign-up" size="sm">Start free</MagneticLink>
          </div>
        </div>
      </nav>

      <main>
        <header className={s.hero}>
          <div className={`${s.wrap} ${s.heroGrid}`}>
            <div className={s.heroCopy}>
              <Reveal y={10}>
                <p className={s.kicker}>For US staffing agencies and recruiters</p>
              </Reveal>
              <Reveal delay={0.05}>
                <h1>
                  Submittals that make the case for your candidate,{" "}
                  <span className={s.h1Soft}>in about 30 seconds.</span>
                </h1>
              </Reveal>
              <Reveal delay={0.12}>
                <p className={s.lede}>
                  You&apos;ve picked the candidate. Upload their resume and paste the job description. SubmitPro maps
                  the resume to every requirement, flags gaps honestly, hides or shows contact details as you choose
                  and puts your agency&apos;s name on it.
                </p>
              </Reveal>
              <Reveal delay={0.18} className={s.ctaRow}>
                <MagneticLink href="/sign-up">Create your first submittal free</MagneticLink>
                <MagneticLink href="#how" variant="ghost">See how it works</MagneticLink>
              </Reveal>
              <Reveal delay={0.24}>
                <p className={s.trust}>
                  <span>10 free submittals</span>
                  <span>No credit card</span>
                  <span>Built by a recruiter with 15 years in US staffing</span>
                </p>
              </Reveal>
            </div>
            <HeroCard />
          </div>
        </header>

        <section className={s.section}>
          <div className={s.wrap}>
            <Reveal className={s.sectionHead}>
              <h2>Formatting doesn&apos;t win interviews. Fit does.</h2>
              <p>The same candidate, written up two ways.</p>
            </Reveal>
            <BeforeAfter />
          </div>
        </section>

        <section id="how" className={`${s.section} ${s.sectionTint}`}>
          <div className={s.wrap}>
            <Reveal className={s.sectionHead}>
              <h2>How it works</h2>
              <p>Three steps. Nothing to install.</p>
            </Reveal>
            {/* Same steps and line-drawing motion as the original site */}
            <ol className={`steps-line ${s.stepsLine}`} data-reveal>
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

        <section className={s.section}>
          <div className={s.wrap}>
            <Reveal className={s.sectionHead}>
              <h2>Everything a submittal needs. Nothing it shouldn&apos;t say.</h2>
              <p>SubmitPro only uses what&apos;s in the resume, and tells you where the gaps are.</p>
            </Reveal>
            <Features />
          </div>
        </section>

        <section className={`${s.section} ${s.sectionTint}`}>
          <div className={s.wrap}>
            <Proof />
          </div>
        </section>

        <section id="pricing" className={s.section}>
          <div className={s.wrap}>
            <Reveal className={s.sectionHead}>
              <h2>Simple pricing</h2>
              <p>Start with 10 free submittals. Pay yearly and get 2 months free.</p>
            </Reveal>
            <Pricing />
          </div>
        </section>

        <section id="faq" className={`${s.section} ${s.sectionTint}`}>
          <div className={`${s.wrap} ${s.faqGrid}`}>
            <Reveal className={s.sectionHead}>
              <h2>Questions recruiters ask</h2>
              <p>
                Something else? Email <a href="mailto:support@submitpro.io">support@submitpro.io</a>
              </p>
            </Reveal>
            <Faq />
          </div>
        </section>

        <section className={s.section}>
          <div className={s.wrap}>
            <Reveal className={s.final}>
              <h2>Try it on your next submittal</h2>
              <p>10 free submittals and no card. If it doesn&apos;t save you time, you&apos;ve lost nothing.</p>
              <MagneticLink href="/sign-up">Create your first submittal free</MagneticLink>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={`${s.wrap} ${s.footInner}`}>
          <Logo />
          <span>© 2026 SubmitPro, a Pridus Global product</span>
          <nav aria-label="Legal">
            <Link href="/pricing">Pricing</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <a href="mailto:support@submitpro.io">Support</a>
          </nav>
        </div>
      </footer>
      <ScrollReveal />
    </div>
  );
}
