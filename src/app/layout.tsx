import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import HelpBubble from "@/components/HelpBubble";

const description =
  "SubmitPro is an AI candidate submittal builder for US staffing agencies. Upload a resume, paste the job description and get a client-ready, branded submittal in about 30 seconds, with every requirement checked and gaps flagged.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SubmitPro: AI candidate submittals for staffing agencies",
    template: "%s | SubmitPro",
  },
  description,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "SubmitPro: client-ready candidate submittals in about 30 seconds",
    description,
    locale: "en_US",
  },
  // Proves to Bing Webmaster Tools that we own the site
  verification: { other: { "msvalidate.01": "002534476B95361236CC45BA39A6EA73" } },
  twitter: {
    card: "summary_large_image",
    title: "SubmitPro: client-ready candidate submittals in about 30 seconds",
    description,
  },
};

// Sign-in boxes match the light paper look
const clerkAppearance = {
  // Current Clerk variable names (colorText, colorInputBackground etc. were retired)
  variables: {
    colorPrimary: "#5B3FD6",
    colorPrimaryForeground: "#FFFFFF",
    colorBackground: "#FFFFFF",
    colorForeground: "#14163A",
    colorMutedForeground: "#4A4E6E",
    colorMuted: "#F4F5F9",
    colorInput: "#FFFFFF",
    colorInputForeground: "#14163A",
    colorNeutral: "#14163A",
    colorBorder: "#DCDFEA",
    colorRing: "#5B3FD6",
    colorDanger: "#B42318",
    colorSuccess: "#11683C",
    colorShadow: "#14163A",
    colorModalBackdrop: "rgba(20, 22, 58, 0.4)",
    borderRadius: "8px",
    fontFamily: "Figtree, system-ui, sans-serif",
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
          {/* "How can I help?" bubble on the public pages (hidden on sign-in pages and inside the app) */}
          <HelpBubble />
          {/* Cookie-free visit statistics (Vercel Web Analytics) */}
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}
