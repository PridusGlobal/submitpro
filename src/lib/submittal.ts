// Shape of a generated submittal, shared by the API and the dashboard.

export type RequirementStatus = "met" | "partial" | "gap";

export type Submittal = {
  candidate_name: string;
  // Full name and contact details from the resume. Shown only when the recruiter turns them on.
  full_name: string;
  contact: { email: string; phone: string; location: string; linkedin: string };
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
// The AI sometimes sends a list as a JSON string, sometimes wrapped in ``` fences,
// sometimes with curly quotes. Try hard to turn it back into data.
function parseMaybe(v: unknown): unknown {
  if (typeof v !== "string") return v;
  let t = v.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  if (!/^[[{]/.test(t)) return v;
  for (let i = 0; i < 2; i++) {
    try {
      return JSON.parse(t);
    } catch {
      t = t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/,\s*([\]}])/g, "$1");
    }
  }
  return v;
}

type Obj = Record<string, unknown>;

// Accepts a list of objects, a list of strings, an object map, or plain lines of text
function objList(v: unknown): Obj[] {
  v = parseMaybe(v);
  if (Array.isArray(v)) {
    return v
      .map((x) => parseMaybe(x))
      .map((x) => (x && typeof x === "object" && !Array.isArray(x) ? (x as Obj) : typeof x === "string" ? { text: x } : null))
      .filter((x): x is Obj => !!x);
  }
  if (v && typeof v === "object") {
    // e.g. { "Languages": ["Java"], "Cloud": ["AWS"] } or { "items": [...] }
    const o = v as Obj;
    const inner = o.items ?? o.list ?? o.data;
    if (Array.isArray(inner)) return objList(inner);
    return Object.entries(o).map(([key, value]) => ({ key, value }));
  }
  if (typeof v === "string") return v.split(/\n+/).map((t) => t.trim()).filter(Boolean).map((text) => ({ text }));
  return [];
}

// First non-empty value among several possible field names
function pick(o: Obj, keys: string[]): unknown {
  for (const k of keys) {
    const val = o[k];
    if (val !== undefined && val !== null && val !== "") return val;
  }
  return undefined;
}

function statusOf(v: unknown): RequirementStatus {
  const s = str(v).toLowerCase();
  if (/^(met|yes|true|meets|matched|full|strong|✓|✅)/.test(s)) return "met";
  if (/^(gap|no|false|missing|not met|unmet|none|❌|✗)/.test(s)) return "gap";
  return "partial";
}
function int(v: unknown): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function normalizeSubmittal(raw: unknown): Submittal | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;

  const requirements = objList(pick(r, ["requirements", "requirements_match", "must_haves", "requirement_matches"]))
    .map((x) => {
      let requirement = str(pick(x, ["requirement", "name", "title", "item", "criterion", "must_have", "key", "text"]));
      let status: RequirementStatus = statusOf(pick(x, ["status", "result", "match", "met", "value"]));
      let evidence = str(pick(x, ["evidence", "notes", "note", "details", "reason", "explanation"]));
      // Plain text such as "Met: 5+ years AEM — 8 years at Macy's"
      if (x.text && !x.requirement) {
        const m = /^\s*\[?(met|partial|gap)\]?\s*[:\-–]\s*(.+)$/i.exec(str(x.text));
        if (m) {
          status = statusOf(m[1]);
          const [req, ...rest] = m[2].split(/\s[—–-]\s|:\s/);
          requirement = req.trim();
          evidence = rest.join(" ").trim() || evidence;
        }
      }
      return { requirement, status, evidence };
    })
    .filter((x) => x.requirement);

  const musts_total = int(r.musts_total) || requirements.length;
  const musts_met = Math.min(int(r.musts_met), musts_total);
  const fitRaw = str(r.fit_rating).toLowerCase();
  const fit_rating = FITS.find((f) => fitRaw.startsWith(f.split(" ")[0].toLowerCase())) ?? "Partial fit";

  const s: Submittal = {
    candidate_name: str(r.candidate_name) || "Candidate",
    full_name: str(pick(r, ["full_name", "name"])),
    contact: (() => {
      const parsed = parseMaybe(r.contact);
      const c = (parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {}) as Obj;
      return {
        email: str(pick(c, ["email", "e_mail"])),
        phone: str(pick(c, ["phone", "mobile", "telephone"])),
        location: str(pick(c, ["location", "city", "address"])),
        linkedin: str(pick(c, ["linkedin", "linkedin_url", "profile"])),
      };
    })(),
    headline: str(r.headline),
    fit_rating,
    musts_met,
    musts_total,
    why_this_candidate: str(r.why_this_candidate),
    requirements,
    skills: objList(pick(r, ["skills", "skill_groups", "skills_by_category"]))
      .map((x) => {
        let category = str(pick(x, ["category", "name", "group", "key", "title"]));
        let items = strList(parseMaybe(pick(x, ["items", "skills", "list", "values", "value"])));
        // Plain text such as "Languages: Java, JavaScript"
        if (!items.length && x.text) {
          const [c, ...rest] = str(x.text).split(":");
          if (rest.length) {
            category = c.trim();
            items = rest.join(":").split(/,|·|\|/).map((t) => t.trim()).filter(Boolean);
          } else {
            items = [str(x.text)];
          }
        }
        if (items.length === 1 && /,|·/.test(items[0])) items = items[0].split(/,|·/).map((t) => t.trim()).filter(Boolean);
        return { category: category || "Skills", items };
      })
      .filter((x) => x.items.length),
    experience: objList(pick(r, ["experience", "relevant_experience", "work_experience", "roles"]))
      .map((x) => ({
        title: str(pick(x, ["title", "role", "position", "job_title", "text"])),
        company: str(pick(x, ["company", "employer", "organization", "client"])),
        dates: str(pick(x, ["dates", "duration", "period", "years", "date_range"])),
        highlights: strList(parseMaybe(pick(x, ["highlights", "bullets", "achievements", "responsibilities", "details"]))),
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

// The client must never receive a submittal with its main sections missing
export function isComplete(s: Submittal): boolean {
  return !!s.why_this_candidate && s.requirements.length > 0 && s.skills.length > 0 && s.experience.length > 0;
}

export const SYSTEM_PROMPT = `You are an expert US staffing recruiter writing a candidate submittal that a hiring manager will read.

You receive a candidate's resume and a job description. Produce a client-ready submittal by calling the build_submittal tool.

Rules:
- Use ONLY facts stated in the resume. Never invent skills, years, employers, numbers or certifications. If something is unclear, leave it out or flag it in recruiter_notes.
- Keep contact details OUT of every text field: no email, phone, street address, LinkedIn or other links anywhere except the contact object. candidate_name is first name plus last initial (for example "Emily R.").
- Copy the candidate's full name into full_name and their email, phone, city/state and LinkedIn URL into contact, exactly as written in the resume. Use an empty string for anything not in the resume; never guess. Never include a street address.
- Identify the job's must-have requirements (usually 4 to 8). For each, mark "met", "partial" or "gap" and give one short line of evidence from the resume. Be honest about gaps; a recruiter's credibility depends on it.
- Mark "met" only when the resume shows every named skill or condition in that requirement. If any named item is missing or unclear (for example the requirement lists HTL and the resume never mentions it), mark "partial" and say which item is missing.
- why_this_candidate: 2 to 4 sentences written FOR THE CLIENT in plain business English, leading with the strongest match to this role. State any important gap factually and neutrally (for example "His AEM work has been front-end; Java/OSGi back-end experience is not shown"). Never use recruiter-to-recruiter language such as "a stretch", "long shot", "don't submit" or advice on whether to submit; put that judgement in recruiter_notes instead.
- Group skills into clear categories (for example Languages, Frameworks, Cloud, Tools, Domain). Put each skill in one place only; do not dump everything into one list.
- Experience: include EVERY role in the resume, most recent first, with title, company and dates copied exactly as written. Clients expect the full work history, so never drop, merge or skip a role, even an old, short or unrelated one. If one employer lists several positions, list each position as its own role.
- Highlights: give the most recent and most relevant roles 2 to 3 short highlights picked for relevance to the job. Give older or less relevant roles 1 short highlight, or none when the resume gives no detail. Keep every highlight to one line.
- Before calling the tool, count the roles in the resume and check that experience has exactly that many entries.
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
      full_name: { type: "string", description: "Full name exactly as on the resume" },
      contact: {
        type: "object",
        description: "Contact details copied from the resume; empty string when not present",
        properties: {
          email: { type: "string" },
          phone: { type: "string" },
          location: { type: "string", description: "City and state only" },
          linkedin: { type: "string" },
        },
        required: ["email", "phone", "location", "linkedin"],
      },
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
        description: "Every role in the resume, most recent first. Never leave a role out.",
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
      "full_name",
      "contact",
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
