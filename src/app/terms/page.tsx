import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        These terms govern your use of SubmitPro (submitpro.io), operated by Pridus Global LLC, 30 N Gould St, Ste R,
        Sheridan, WY 82801, USA. By creating an account you agree to them.
      </p>

      <h2>The service</h2>
      <p>
        SubmitPro uses AI to turn a resume and a job description into a candidate submittal. AI output can contain
        mistakes. Review every submittal before you send it; you are responsible for what you send to your clients.
      </p>

      <h2>Intended use</h2>
      <p>
        SubmitPro is a writing aid. It drafts a submittal for a candidate you have already decided to put forward for a
        role. It is not designed or intended to screen, score, rank or select candidates, or to make or substantially
        assist decisions about whom to hire, interview or advance, and you must not use it for those purposes. The fit
        label and the Met, Partial and Gap labels describe what the resume says about each requirement, to help you
        write the submittal; they are not an assessment of the candidate. Every decision about which candidates to
        submit, and what to send, is yours.
      </p>

      <h2>Your account</h2>
      <p>
        Keep your sign-in secure and give accurate details. You are responsible for activity under your account. You
        may use SubmitPro for your own recruiting business only.
      </p>

      <h2>Your content</h2>
      <p>
        You keep ownership of the resumes, job descriptions and submittals you create. You confirm that you have the
        right to process each candidate&apos;s information, including any consent your local law requires. You give us
        permission to process this content only to provide the service.
      </p>

      <h2>Acceptable use</h2>
      <p>
        Do not use SubmitPro to break the law, to discriminate against candidates, to upload malicious files, or to
        try to access other users&apos; data or overload the service.
      </p>

      <h2>Plans, payment and cancellation</h2>
      <ul>
        <li>New accounts include a number of free submittals, as shown on the pricing page.</li>
        <li>
          Paid plans are billed monthly or yearly, as you choose, and renew for the same period until cancelled. Yearly
          plans are paid in advance for 12 months. You can cancel any time from Billing; you keep access until the end
          of the period you have paid for. Every plan&apos;s submittal allowance resets monthly, yearly plans included,
          and unused monthly submittals do not roll over.
        </li>
        <li>Submittal packs are one-time purchases and do not expire while your account is open.</li>
        <li>Prices are in US dollars. Sales tax is added where it applies. Purchases are sold through Link, a Stripe service that acts as reseller and handles payment, tax and payment support.</li>
        <li>Fees already paid are not refundable, except where the law requires a refund.</li>
      </ul>

      <h2>Availability and changes</h2>
      <p>
        We aim to keep SubmitPro available but do not guarantee it will be uninterrupted. We may change features or
        these terms; we will notify you of material changes by email or in the app.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        SubmitPro is provided &quot;as is&quot;. To the extent the law allows, we are not liable for indirect or
        consequential losses, and our total liability is limited to the amount you paid us in the 3 months before the
        claim.
      </p>

      <h2>Ending your account</h2>
      <p>
        You may close your account at any time. We may suspend accounts that break these terms. These terms are governed
        by the laws of the State of Wyoming, USA.
      </p>

      <h2>Contact</h2>
      <p>
        <a href="mailto:support@submitpro.io">support@submitpro.io</a>
      </p>
    </LegalPage>
  );
}
