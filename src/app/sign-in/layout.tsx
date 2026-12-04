import type { Metadata } from "next";

// Sign-in screens are not useful search results
export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
