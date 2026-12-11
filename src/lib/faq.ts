// Questions agency owners and recruiters ask. Shown on the homepage and marked up for search engines,
// so every answer must stay true to what the app actually does.
export const FAQ = [
  {
    q: "What is SubmitPro?",
    a: "SubmitPro is an AI candidate submittal builder for US staffing agencies. A recruiter uploads a candidate's resume and pastes the job description, and SubmitPro writes a client-ready submittal in about 30 seconds, under the agency's own name and logo. It is made by Pridus Global and is not related to other products with a similar name.",
  },
  {
    q: "What is a candidate submittal?",
    a: "A candidate submittal is the short write-up a recruiter sends a client to present a candidate for an open role. It usually includes a summary of why the candidate fits, how they match each requirement, their key skills and experience, and the candidate's resume.",
  },
  {
    q: "What does a SubmitPro submittal include?",
    a: "A fit summary, each must-have requirement from the job description marked as met, partial or a gap based on what the resume says, key skills, the full work history and the agency's name and logo. The recruiter also gets private notes that are not printed, such as points to confirm with the candidate before sending.",
  },
  {
    q: "Will the AI make up experience the candidate doesn't have?",
    a: "SubmitPro is instructed to use only facts stated in the resume and never to invent skills, years, employers, numbers or certifications. When a requirement isn't covered by the resume, it is flagged as a gap instead of being filled in. Recruiters should still read every submittal before sending it.",
  },
  {
    q: "Can I hide the candidate's contact details?",
    a: "Yes. A switch on each submittal controls whether the candidate's email, phone and LinkedIn appear. Turn it off to stop clients contacting the candidate directly.",
  },
  {
    q: "What file types can I upload?",
    a: "PDF, Word (.docx) and plain text resumes, in any layout.",
  },
  {
    q: "How do I send the submittal to my client?",
    a: "Download it as a PDF or an editable Word file, or copy it as text, then attach it or paste it into your email or applicant tracking system. SubmitPro does not connect directly to an ATS yet.",
  },
  {
    q: "Do you store candidate resumes?",
    a: "We don't save resumes or finished submittals. To write each submittal, the resume and job description are sent to our AI provider, Anthropic, and the result comes back to your browser. If a request fails, part of the AI's response may appear in our error logs, which are deleted automatically within 30 days (usually within a day). Job descriptions are stored only if you choose to save them for reuse, and you can delete them any time.",
  },
  {
    q: "How much does SubmitPro cost?",
    a: "Every account starts with 10 free submittals and no card is needed. After that it is $0.50 per submittal on prepaid packs, or a monthly plan: Starter at $39 for one recruiter, Team at $99 for up to 10 recruiters and Agency at $199 for up to 20 recruiters. Pay yearly and you get 2 months free: $390, $990 or $1,990 a year, with the same allowance every month. Sales tax is added where it applies. Free submittals carry a small \"Made using submitpro.io\" line at the bottom; any plan or pack removes it.",
  },
  {
    q: "Can my whole recruiting team use one account?",
    a: "Yes. On the Team and Agency plans each recruiter has their own login, the team shares one monthly allowance, one agency name and logo, and a shared library of saved job descriptions. The Agency plan adds an admin view of usage by recruiter.",
  },
] as const;
