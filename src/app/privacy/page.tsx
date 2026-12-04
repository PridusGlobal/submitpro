import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        SubmitPro is operated by Pridus Global LLC, 30 N Gould St, Ste R, Sheridan, WY 82801, USA (&quot;we&quot;,
        &quot;us&quot;). This policy explains what we collect when you use submitpro.io and how we use it.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Account details:</strong> your name, email address and, if you sign in with Google, your Google
          profile name and picture. Sign-in is handled by our authentication provider, Clerk.
        </li>
        <li>
          <strong>Billing details:</strong> your plan, usage counts and payment history. Card details are collected and
          stored by Stripe; we never see or store full card numbers.
        </li>
        <li>
          <strong>Documents you submit:</strong> the resumes and job descriptions you upload to create a submittal.
        </li>
        <li>
          <strong>Basic technical data:</strong> server logs such as IP address, browser type and error messages, kept
          to run and secure the service.
        </li>
      </ul>

      <h2>How resumes and job descriptions are handled</h2>
      <p>
        When you create a submittal, the resume and job description are sent to our AI provider, Anthropic, to write
        the submittal, and the result is returned to your browser. We do not keep a copy of resumes, job descriptions
        or finished submittals in a database. If an AI request fails, part of the AI&apos;s response may appear in our
        error logs, which are deleted automatically after a short period. Your agency name and logo are saved only in
        your own browser.
      </p>
      <p>
        You are responsible for having the right to share a candidate&apos;s resume with us, and for deciding whether to
        show the candidate&apos;s contact details on a submittal.
      </p>

      <h2>How we use information</h2>
      <ul>
        <li>To provide SubmitPro, including sign-in, creating submittals and counting usage.</li>
        <li>To take payments, send receipts and manage subscriptions.</li>
        <li>To answer support requests and send important service messages.</li>
        <li>To keep the service secure and fix problems.</li>
      </ul>
      <p>We do not sell your personal information or use your documents to train AI models.</p>

      <h2>Who we share it with</h2>
      <p>
        Only the service providers needed to run SubmitPro: Clerk (sign-in), Stripe (payments), Anthropic (AI
        processing) and Vercel (hosting). Each handles data under its own privacy terms. We may also disclose
        information if the law requires it.
      </p>

      <h2>Google sign-in</h2>
      <p>
        If you sign in with Google, we receive only your name, email address and profile picture. We use them solely to
        create and identify your SubmitPro account, and we do not share them for advertising.
      </p>

      <h2>Keeping and deleting data</h2>
      <p>
        We keep account and billing records while your account is open and as long as needed for tax and accounting.
        To delete your account or ask for a copy of your data, email us and we will respond within 30 days.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy: <a href="mailto:support@submitpro.io">support@submitpro.io</a>
      </p>
    </LegalPage>
  );
}
