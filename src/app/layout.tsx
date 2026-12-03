import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "SubmitPro — Client-ready candidate submittals in 30 seconds",
  description:
    "SubmitPro turns a resume and a job description into a polished, branded candidate submittal in 30 seconds. Built for staffing agencies.",
};

// Sign-in boxes match the dark glass look
const clerkAppearance = {
  variables: {
    colorPrimary: "#8B5CF6",
    colorBackground: "#14163A",
    colorText: "#F2F3FF",
    colorTextSecondary: "#A3A8CC",
    colorInputBackground: "#1B1E48",
    colorInputText: "#F2F3FF",
    colorDanger: "#FB7185",
    borderRadius: "12px",
    fontFamily: "Figtree, system-ui, sans-serif",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider appearance={clerkAppearance}>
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
        </body>
      </html>
    </ClerkProvider>
  );
}
