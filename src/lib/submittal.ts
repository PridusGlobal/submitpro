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

// The AI usually returns exactly the right shape, but not always. Repair anything
// missing or mistyped so the page never crashes while showing a submittal.
const FITS = ["Strong fit", "Good fit", "Partial fit", "Weak fit"] as const;
const STATUSES = ["met", "partial", "gap"] as const;

function str(v: unknown): string {
  if (typeof v === "string") return v.trim();
  if (typeof v === "number") return String(v);
  return "";
}
function strList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(str).filter(Boolean);
  if (typeof v === "string") return v.split(/\n|;|•/).map((x) => x.trim()).filter(Boolean);
  return [];
}
function objList(v: unknown): Record<string, unknown>[] {
  if (typeof v === "string") {
    try {
      v = JSON.parse(v);
    } catch {
      return [];
    }
  }
  return Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : [];
}
function int(v: unknown): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function normalizeSubmittal(raw: unknown): Submittal | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;

  const requirements = objList(r.requirements)
    .map((x) => {
      const s = str(x.status).toLowerCase();
      return {
        requirement: str(x.requirement),
        status: ((STATUSES as readonly string[]).includes(s) ? s : "partial") as RequirementStatus,
        evidence: str(x.evidence),
      };
    })
    .filter((x) => x.requirement);

  const musts_total = int(r.musts_total) || requirements.length;
  const musts_met = Math.min(int(r.musts_met), musts_total);
  const fitRaw = str(r.fit_rating).toLowerCase();
  const fit_rating = FITS.find((f) => fitRaw.startsWith(f.split(" ")[0].toLowerCase())) ?? "Partial fit";

  const s: Submittal = {
    candidate_name: str(r.candidate_name) || "Candidate",
    headline: str(r.headline),
    fit_rating,
    musts_met,
    musts_total,
    why_this_candidate: str(r.why_this_candidate),
    requirements,
    skills: objList(r.skills)
      .map((x) => ({ category: str(x.category) || "Skills", items: strList(x.items) }))
      .filter((x) => x.items.length),
    experience: objList(r.experience)
      .map((x) => ({
        title: str(x.title),
        company: str(x.company),
        dates: str(x.dates),
        highlights: strList(x.highlights),
      }))
      .filter((x) => x.title || x.company),
    education: strList(r.education),
    certifications: strList(r.certifications),
    recruiter_notes: strList(r.recruiter_notes),
  };
  // A submittal with no summary and no requirements is not usable
  if (!s.why_this_candidate && s.requirements.length === 0) return null;
  return s;
}

export const SYSTEM_PROMPT = `You are an expert US staffing recruiter writing a candidate submittal that a hiring manager will read.

You receive a candidate's resume and a job description. Produce a client-ready submittal by calling the build_submittal tool.

Rules:
- Use ONLY facts stated in the resume. Never invent skills, years, employers, numbers or certifications. If something is unclear, leave it out or flag it in recruiter_notes.
- Remove all contact details: no email, phone, street address, LinkedIn or other links. Show the candidate as first name plus last initial (for example "Priya S.").
- Identify the job's must-have requirements (usually 4 to 8). For each, mark "met", "partial" or "gap" and give one short line of evidence from the resume. Be honest about gaps; a recruiter's credibility depends on it.
- Mark "met" only when the resume shows every named skill or condition in that requirement. If any named item is missing or unclear (for example the requirement lists HTL and the resume never mentions it), mark "partial" and say which item is missing.
- why_this_candidate: 2 to 4 sentences written FOR THE CLIENT in plain business English, leading with the strongest match to this role. State any important gap factually and neutrally (for example "His AEM work has been front-end; Java/OSGi back-end experience is not shown"). Never use recruiter-to-recruiter language such as "a stretch", "long shot", "don't submit" or advice on whether to submit; put that judgement in recruiter_notes instead.
- Group skills into clear categories (for example Languages, Frameworks, Cloud, Tools, Domain). Put each skill in one place only; do not dump everything into one list.
- Experience: most recent first, at most 4 roles, 2 to 3 short highlights each, picked for relevance to the job.
- recruiter_notes: short private notes for the recruiter, such as items to verify before sending (visa, notice period, an unexplained gap), and your frank view on whether this candidate is worth submitting. Use an empty list if none.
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
