import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "SubmitPro — Client-ready candidate submittals in 30 seconds",
  description:
    "SubmitPro turns a resume and a job description into a polished, branded candidate submittal in 30 seconds. Built for staffing agencies.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
