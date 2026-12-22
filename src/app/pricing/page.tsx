import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import ScrollReveal from "@/components/ScrollReveal";
import Pricing from "@/components/landing/Pricing";
import { MagneticLink, Reveal } from "@/components/landing/motion";
import s from "@/components/landing/landing.module.css";

export const metadata: Metadata = {
  title: "Pricing",
  description: "SubmitPro pricing: 10 free submittals, then pay as you go or a monthly or yearly plan for one recruiter or your whole team.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <div className={s.page}>
      <nav className={s.nav}>
        <div className={`${s.wrap} ${s.navInner}`}>
          <Logo />
          <div className={s.navLinks}>
            <Link href="/sign-in" className={s.navLink}>Sign in</Link>
            <MagneticLink href="/sign-up" size="sm">Start free</MagneticLink>
          </div>
        </div>
      </nav>
      <main className={s.section}>
        <div className={s.wrap}>
          <Reveal className={s.sectionHead}>
            <h1 className={s.pageTitle}>Pricing</h1>
            <p>Every account starts with 10 free submittals and no card. Pay yearly and get 2 months free.</p>
          </Reveal>
          <Pricing />
        </div>
      </main>
      <footer className={s.footer}>
        <div className={`${s.wrap} ${s.footInner}`}>
          <Logo />
          <span>© 2026 SubmitPro, a Pridus Global product</span>
          <nav aria-label="Legal">
            <Link href="/">Home</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
      </footer>
      <ScrollReveal />
    </div>
  );
}
