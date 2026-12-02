// Shape of a generated submittal, shared by the API and the dashboard.

export type RequirementStatus = "met" | "partial" | "gap";

export type Submittal = {
  candidate_name: string;
  headline: string;
  fit_rating: "Strong fit" | "Good fit" | "Partial fit" | "Weak fit";
  musts_met: number;
  musts_total: number;
  why_this_candidate: string;
  requirements: { requirement: string; status: RequirementStatus; evidence: string }[];
  skills: { category: string; items: string[] }[];
  experience: { title: string; company: string; dates: string; highlights: string[] }[];
  education: string[];
  certifications: string[];
  recruiter_notes: string[];
};

export const SYSTEM_PROMPT = `You are an expert US staffing recruiter writing a candidate submittal that a hiring manager will read.

You receive a candidate's resume and a job description. Produce a client-ready submittal by calling the build_submittal tool.

Rules:
- Use ONLY facts stated in the resume. Never invent skills, years, employers, numbers or certifications. If something is unclear, leave it out or flag it in recruiter_notes.
- Remove all contact details: no email, phone, street address, LinkedIn or other links. Show the candidate as first name plus last initial (for example "Priya S.").
- Identify the job's must-have requirements (usually 4 to 8). For each, mark "met", "partial" or "gap" and give one short line of evidence from the resume. Be honest about gaps; a recruiter's credibility depends on it.
- why_this_candidate: 2 to 4 sentences in plain business English on why this person fits THIS role, leading with the strongest match.
- Group skills into clear categories (for example Languages, Frameworks, Cloud, Tools, Domain). Put each skill in one place only; do not dump everything into one list.
- Experience: most recent first, at most 4 roles, 2 to 3 short highlights each, picked for relevance to the job.
- recruiter_notes: short private notes for the recruiter, such as items to verify before sending (visa, notice period, an unexplained gap). Use an empty list if none.
- fit_rating must reflect musts_met out of musts_total: Strong fit when nearly all are met, Weak fit when most are gaps.
- Write in US English. Be concise and specific.`;

export const SUBMITTAL_TOOL = {
  name: "build_submittal",
  description: "Return the finished candidate submittal.",
  input_schema: {
    type: "object" as const,
    properties: {
      candidate_name: { type: "string", description: "First name and last initial only" },
      headline: {
        type: "string",
        description: "One line, e.g. 'Senior Java Developer · 8 years · Dallas, TX (city/state only)'",
      },
      fit_rating: { type: "string", enum: ["Strong fit", "Good fit", "Partial fit", "Weak fit"] },
      musts_met: { type: "integer" },
      musts_total: { type: "integer" },
      why_this_candidate: { type: "string" },
      requirements: {
        type: "array",
        items: {
          type: "object",
          properties: {
            requirement: { type: "string" },
            status: { type: "string", enum: ["met", "partial", "gap"] },
            evidence: { type: "string" },
          },
          required: ["requirement", "status", "evidence"],
        },
      },
      skills: {
        type: "array",
        items: {
          type: "object",
          properties: {
            category: { type: "string" },
            items: { type: "array", items: { type: "string" } },
          },
          required: ["category", "items"],
        },
      },
      experience: {
        type: "array",
        items: {
          type: "object",
          properties: {
            title: { type: "string" },
            company: { type: "string" },
            dates: { type: "string" },
            highlights: { type: "array", items: { type: "string" } },
          },
          required: ["title", "company", "dates", "highlights"],
        },
      },
      education: { type: "array", items: { type: "string" } },
      certifications: { type: "array", items: { type: "string" } },
      recruiter_notes: { type: "array", items: { type: "string" } },
    },
    required: [
      "candidate_name",
      "headline",
      "fit_rating",
      "musts_met",
      "musts_total",
      "why_this_candidate",
      "requirements",
      "skills",
      "experience",
      "education",
      "certifications",
      "recruiter_notes",
    ],
  },
};
