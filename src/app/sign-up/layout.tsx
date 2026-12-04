import type { Metadata } from "next";

// Sign-in screens are not useful search results
export const metadata: Metadata = { title: "Create your account", robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
