import Anthropic from "@anthropic-ai/sdk";
import { auth } from "@clerk/nextjs/server";
import { SYSTEM_PROMPT, SUBMITTAL_TOOL, isComplete, normalizeSubmittal, type Submittal } from "@/lib/submittal";
import { allowanceOf, consumeOne, resolveHolder } from "@/lib/billing";
import { rateLimited } from "@/lib/ratelimit";
import { logSubmittal } from "@/lib/events";
import { isSample } from "@/lib/sample";

export const runtime = "nodejs";
export const maxDuration = 120;

const MODEL = process.env.SUBMITPRO_MODEL || "claude-sonnet-5-5";
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const MAX_TEXT = 30_000; // characters // 4 MB

export async function POST(req: Request) {
  const { userId, orgId } = await auth();
  if (!userId) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }
  // Each submittal costs AI credit: cap how fast one login can create them
  const slow = await rateLimited([
    [`submittal:min:${userId}`, 6, 60],
    [`submittal:hour:${userId}`, 120, 3600],
  ]);
  if (slow) return slow;

  const form = await req.formData();
  const jd = String(form.get("jd") || "").trim();
  const pastedResume = String(form.get("resumeText") || "").trim();
  const file = form.get("resume");
  // The built-in sample candidate is free, so new users can try SubmitPro without using an allowance
  const sample = !(file instanceof File && file.size > 0) && isSample(pastedResume, jd);

  // Check the agency still has submittals left before spending AI credit
  // (in a team with a plan, the team's shared allowance pays)
  const { holder, billing } = await resolveHolder(userId, orgId);
  const allowance = allowanceOf(billing, { free: holder.kind === "user" });
  if (!allowance.source && !sample) {
    const who = holder.kind === "org" ? "your team's" : "your";
    return Response.json(
      {
        error: allowance.plan
          ? `You've used all ${allowance.planLimit} submittals on ${who} ${allowance.planName} plan this month. ${holder.kind === "org" ? "Ask your team admin to upgrade or buy a submittal pack." : "Upgrade or buy a submittal pack to keep going."}`
          : "You've used your 10 free submittals. Choose a plan or buy a submittal pack to keep going.",
        code: "limit_reached",
      },
      { status: 402 },
    );
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "The AI key is not set up yet. Add ANTHROPIC_API_KEY in Vercel settings." },
      { status: 500 },
    );
  }


  if (jd.length < 50) {
    return Response.json({ error: "Please paste the full job description." }, { status: 400 });
  }
  if (jd.length > MAX_TEXT) {
    return Response.json({ error: "That job description is too long. Please trim it to the key details." }, { status: 400 });
  }
  if (pastedResume.length > MAX_TEXT * 2) {
    return Response.json({ error: "That resume text is too long. Please upload the file instead." }, { status: 400 });
  }

  // Build the resume part of the message: a PDF goes to Claude as a document,
  // a Word file or plain text goes as text.
  const resumeBlocks: Anthropic.ContentBlockParam[] = [];
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES) {
      return Response.json({ error: "That file is over 4 MB. Please use a smaller file." }, { status: 400 });
    }
    const name = file.name.toLowerCase();
    const bytes = Buffer.from(await file.arrayBuffer());
    // Check the file really is what its name says (first bytes), not just the extension
    const isPdf = bytes.subarray(0, 5).toString("latin1") === "%PDF-";
    const isZip = bytes[0] === 0x50 && bytes[1] === 0x4b; // .docx files are zip archives
    if (name.endsWith(".pdf") && !isPdf) {
      return Response.json({ error: "That file doesn't look like a real PDF. Please try another file." }, { status: 400 });
    }
    if (name.endsWith(".docx") && !isZip) {
      return Response.json({ error: "That file doesn't look like a real Word file. Please try another file." }, { status: 400 });
    }
    if (name.endsWith(".pdf")) {
      resumeBlocks.push({
        type: "document",
        source: { type: "base64", media_type: "application/pdf", data: bytes.toString("base64") },
        title: "Candidate resume",
      });
    } else if (name.endsWith(".docx")) {
      const mammoth = await import("mammoth");
      const { value } = await mammoth.extractRawText({ buffer: bytes });
      if (!value.trim()) {
        return Response.json({ error: "Could not read text from that Word file." }, { status: 400 });
      }
      resumeBlocks.push({ type: "text", text: `CANDIDATE RESUME:\n${value.slice(0, MAX_TEXT * 2)}` });
    } else if (name.endsWith(".txt")) {
      const text = bytes.toString("utf8");
      if (text.includes("\u0000")) {
        return Response.json({ error: "That doesn't look like a plain text file." }, { status: 400 });
      }
      resumeBlocks.push({ type: "text", text: `CANDIDATE RESUME:\n${text.slice(0, MAX_TEXT * 2)}` });
    } else {
      return Response.json(
        { error: "Please upload a PDF or Word (.docx) file, or paste the resume text." },
        { status: 400 },
      );
    }
  } else if (pastedResume.length >= 100) {
    resumeBlocks.push({ type: "text", text: `CANDIDATE RESUME:\n${pastedResume}` });
  } else {
    return Response.json({ error: "Please upload a resume or paste its text." }, { status: 400 });
  }

  const client = new Anthropic();
  try {
    const ask = () =>
      client.messages.create({
        model: MODEL,
        // Room for a long work history: a cut-off answer would lose the later roles
        max_tokens: 12000,
        system: SYSTEM_PROMPT,
        tools: [SUBMITTAL_TOOL],
        // This model does not accept a forced tool choice; the prompt requires the tool instead
        tool_choice: { type: "auto" },
        messages: [
          {
            role: "user",
            content: [
              ...resumeBlocks,
              { type: "text", text: `JOB DESCRIPTION:\n${jd}` },
              {
                type: "text",
                text:
                  "Build the submittal for this candidate and job. Respond only by calling the build_submittal tool. " +
                  "Send requirements, skills and experience as real JSON arrays of objects, never as text strings.",
              },
            ],
          },
        ],
      });

    // Up to two attempts: a submittal with empty main sections is never sent to the recruiter
    let submittal: Submittal | null = null;
    for (let attempt = 1; attempt <= 2 && !(submittal && isComplete(submittal)); attempt++) {
      const message = await ask();
      const toolUse = message.content.find((b) => b.type === "tool_use");
      const candidate = toolUse && toolUse.type === "tool_use" ? normalizeSubmittal(toolUse.input) : null;
      if (!candidate || !isComplete(candidate)) {
        // Log only the shape of the answer, never its text: it contains candidate details
        console.error(
          `Incomplete AI response (attempt ${attempt}, stop: ${message.stop_reason})`,
          JSON.stringify(describeShape(toolUse && toolUse.type === "tool_use" ? toolUse.input : message.content)),
        );
      }
      if (candidate) submittal = candidate;
    }
    if (!submittal || !isComplete(submittal)) {
      return Response.json(
        {
          error:
            "The AI couldn't finish every section of this submittal. Please click Create submittal again. This attempt was not counted.",
        },
        { status: 502 },
      );
    }
    // Count it only once the submittal was actually produced (the sample is never counted)
    if (!sample && allowance.source) {
      try {
        await consumeOne(holder, billing, allowance.source, userId);
      } catch (err) {
        console.error("Could not record usage", err);
      }
    }
    try {
      await logSubmittal({ userId, orgId: orgId ?? null, holderKind: holder.kind, source: sample ? "sample" : (allowance.source ?? "unknown") });
    } catch (err) {
      console.error("Could not log submittal for the admin page", err);
    }
    // Free-allowance submittals carry a small "Made using submitpro.io" line; paid ones don't
    return Response.json({ submittal, madeWith: sample || allowance.source === "free", sample });
  } catch (err) {
    console.error("Submittal generation failed", err);
    if (err instanceof Anthropic.APIError) {
      const detail = `${err.status ?? ""} ${err.type ?? ""}`.trim();
      const reason =
        err.status === 401
          ? "The AI key was rejected. Check ANTHROPIC_API_KEY in Vercel."
          : err.status === 400 && /credit/i.test(err.message)
            ? "The AI account has no credit. Add credit at console.anthropic.com."
            : err.status === 404
              ? "The AI model name was not found."
              : err.status === 429
                ? "Too many requests right now. Please wait a minute and try again."
                : "The AI service returned an error.";
      return Response.json({ error: `${reason} (${detail}: ${err.message.slice(0, 160)})` }, { status: 502 });
    }
    return Response.json(
      { error: `Something went wrong while writing the submittal: ${err instanceof Error ? err.message.slice(0, 160) : "unknown error"}` },
      { status: 502 },
    );
  }
}

// e.g. { requirements: "array(5)", skills: "string(212)", why_this_candidate: "string(640)" }
function describeShape(v: unknown, depth = 0): unknown {
  if (Array.isArray(v)) return depth > 1 ? `array(${v.length})` : [`array(${v.length})`, v.length ? describeShape(v[0], depth + 1) : null];
  if (v && typeof v === "object") {
    if (depth > 1) return "object";
    return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, describeShape(x, depth + 1)]));
  }
  return typeof v === "string" ? `string(${v.length})` : typeof v;
}
