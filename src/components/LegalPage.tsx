import Link from "next/link";
import Logo from "@/components/Logo";

export const LEGAL_UPDATED = "December 3, 2026";

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <Link href="/" aria-label="SubmitPro home">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="wrap legal">
        <h1>{title}</h1>
        <p className="legal-updated">Last updated {LEGAL_UPDATED}</p>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        © 2026 SubmitPro, a Pridus Global product · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
      </div>
    </footer>
  );
}
