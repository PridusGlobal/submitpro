import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const description =
  "SubmitPro is an AI candidate submittal builder for US staffing agencies. Upload a resume, paste the job description and get a client-ready, branded submittal in 30 seconds, with every requirement checked and gaps flagged.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SubmitPro: AI candidate submittals for staffing agencies",
    template: "%s | SubmitPro",
  },
  description,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "SubmitPro: client-ready candidate submittals in 30 seconds",
    description,
    locale: "en_US",
  },
  // Proves to Bing Webmaster Tools that we own the site
  verification: { other: { "msvalidate.01": "002534476B95361236CC45BA39A6EA73" } },
  twitter: {
    card: "summary_large_image",
    title: "SubmitPro: client-ready candidate submittals in 30 seconds",
    description,
  },
};

// Sign-in boxes match the dark glass look
const clerkAppearance = {
  // Current Clerk variable names (colorText, colorInputBackground etc. were retired)
  variables: {
    colorPrimary: "#8B5CF6",
    colorPrimaryForeground: "#FFFFFF",
    colorBackground: "#14163A",
    colorForeground: "#F2F3FF",
    colorMutedForeground: "#A3A8CC",
    colorMuted: "#1B1E48",
    colorInput: "#1B1E48",
    colorInputForeground: "#F2F3FF",
    colorNeutral: "#FFFFFF",
    colorBorder: "rgba(255, 255, 255, 0.16)",
    colorRing: "#22D3EE",
    colorDanger: "#FB7185",
    colorSuccess: "#34D399",
    colorShadow: "#000000",
    colorModalBackdrop: "rgba(8, 10, 31, 0.7)",
    borderRadius: "12px",
    fontFamily: "Figtree, system-ui, sans-serif",
  },
  elements: {
    socialButtonsBlockButton: {
      border: "1px solid rgba(255, 255, 255, 0.22)",
      backgroundColor: "rgba(255, 255, 255, 0.06)",
    },
    userButtonPopoverCard: { border: "1px solid rgba(255, 255, 255, 0.16)" },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider appearance={clerkAppearance} signInUrl="/sign-in" signUpUrl="/sign-up">
      <html lang="en">
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          {/* eslint-disable-next-line @next/next/no-page-custom-font -- fonts load for every page from the root layout */}
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Figtree:wght@400;500;600;700&display=swap"
          />
        </head>
        <body>
          <div className="aurora" aria-hidden="true" />
          {children}
          {/* Cookie-free visit statistics (Vercel Web Analytics) */}
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}
