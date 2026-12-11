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
          <strong>Billing details:</strong> your plan, usage counts, the date and time of each submittal you create
          (not its content) and payment history. Card details are collected and stored by Stripe; we never see or store full card numbers.
        </li>
        <li>
          <strong>Documents you submit:</strong> the resumes and job descriptions you upload to create a submittal, and
          any job descriptions you choose to save for reuse.
        </li>
        <li>
          <strong>Team details:</strong> if you use a team account, the team name, logo, members and how many
          submittals each member has created.
        </li>
        <li>
          <strong>Basic technical data:</strong> server logs such as IP address, browser type and error messages, kept
          to run and secure the service.
        </li>
        <li>
          <strong>Website usage:</strong> anonymous visit statistics (pages viewed, referring site, country, device type)
          from Vercel Web Analytics. It does not use cookies and does not identify you personally.
        </li>
      </ul>

      <h2>How resumes and job descriptions are handled</h2>
      <p>
        When you create a submittal, the resume and job description are sent to our AI provider, Anthropic, to write
        the submittal, and the result is returned to your browser. We do not keep a copy of resumes or finished
        submittals. Job descriptions are stored only if you click to save them, in our database (hosted by Supabase),
        and you can delete them at any time. If an AI request fails, part of the AI&apos;s response may appear in our
        error logs, which are deleted automatically within 30 days (usually within a day). On a personal account, your agency name and
        logo are saved only in your own browser; on a team account, the team name and logo are stored with Clerk so
        every member sees them.
      </p>
      <p>
        You are responsible for having the right to share a candidate&apos;s resume with us, and for deciding whether to
        show the candidate&apos;s contact details on a submittal.
      </p>

      <h2>Help chat on our website</h2>
      <p>
        Questions you type into the &quot;How can I help?&quot; chat are sent to Anthropic to write an answer from our
        published FAQ and pricing. We do not store the chat. If you choose to leave your email so the team can reply,
        we store your email address, your question and the page you asked from in our database (hosted by Supabase),
        use them only to answer you, and delete them within 12 months. Please don&apos;t type personal or candidate
        details into the chat.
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
        Only the service providers needed to run SubmitPro: Clerk (sign-in and teams), Stripe and its Link service
        (payments), Anthropic (AI processing), Vercel (hosting and website statistics), Supabase (database for saved
        job descriptions and help requests) and Google Workspace (email). Each handles data under its own privacy terms. We may also
        disclose information if the law requires it.
      </p>

      <h2>Payments through Link</h2>
      <p>
        Purchases are sold through Link, a Stripe service that acts as the reseller and merchant of record. Link
        handles your payment details, sales tax and payment support, and its own privacy policy applies to that data.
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

      <h2>Your rights, including California residents</h2>
      <p>
        You can ask to see, correct or delete the personal information we hold about you, or for a copy of it, by
        emailing us. We will not treat you differently for making a request. We do not sell or share personal
        information for cross-context behavioral advertising, as those terms are defined in the California Consumer
        Privacy Act.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy: <a href="mailto:support@submitpro.io">support@submitpro.io</a>
      </p>
    </LegalPage>
  );
}
