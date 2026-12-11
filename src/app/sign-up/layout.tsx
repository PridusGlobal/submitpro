import type { Metadata } from "next";

// Sign-in screens are not useful search results. No canonical tag, so Google gets one clear signal: don't list this page.
export const metadata: Metadata = {
  title: "Create your account",
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
