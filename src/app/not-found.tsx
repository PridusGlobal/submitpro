import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import { SiteFooter } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <Logo />
        </div>
      </header>
      <main className="wrap not-found">
        <h1>This page doesn&apos;t exist</h1>
        <p>The link may be old or mistyped. Head back to the homepage, or sign in to create a submittal.</p>
        <div className="cta-row">
          <Link className="btn" href="/">
            Go to the homepage
          </Link>
          <Link className="btn ghost" href="/sign-in">
            Sign in
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
