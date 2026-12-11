"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// The small "How can I help?" bubble in the bottom right corner of the public pages.
// Answers come from /api/help (built from the site's own FAQ and plans). When it can't answer,
// the visitor can leave their email and the question shows up on the /admin page.

// Not shown on sign-in pages or inside the app
const HIDDEN_ON = ["/sign-in", "/sign-up", "/dashboard", "/admin"];
const GREETING = "Hi! How can I help? Ask me about plans, the free trial or how SubmitPro works.";
const SUGGESTIONS = ["How does the free trial work?", "Which plan fits a team of 5?", "Do you store resumes?"];
const MAX_CHARS = 800;

type Msg = { role: "user" | "assistant"; text: string };

export default function HelpBubble() {
  const pathname = usePathname() ?? "/";
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [offerEmail, setOfferEmail] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bubbleRef = useRef<HTMLButtonElement>(null);

  // Keep the newest message in view
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [msgs, busy, emailOpen, error]);

  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  function show() {
    setOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  }
  function hide() {
    setOpen(false);
    bubbleRef.current?.focus();
  }

  async function ask(text: string) {
    const q = text.trim().slice(0, MAX_CHARS);
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", text: q }];
    setMsgs(next);
    setDraft("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { answer?: string; needsHuman?: boolean; error?: string };
      if (!res.ok || !data.answer) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setMsgs((m) => [...m, { role: "assistant", text: data.answer as string }]);
      if (data.needsHuman) setOfferEmail(true);
    } catch {
      setError("Couldn't connect. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function openEmail() {
    // Start from what the visitor already asked; they can edit it
    const asked = msgs.filter((m) => m.role === "user").map((m) => m.text);
    setQuestion(asked.slice(-3).join("\n\n").slice(0, 2000));
    setError("");
    setEmailOpen(true);
  }

  async function sendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/help/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), question: question.trim(), page: pathname }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setSentTo(email.trim());
      setEmailOpen(false);
      setOfferEmail(false);
    } catch {
      setError("Couldn't connect. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="help">
      {open && (
        <section
          id={panelId}
          className="help-panel"
          role="dialog"
          aria-label="SubmitPro help"
          onKeyDown={(e) => {
            if (e.key === "Escape") hide();
          }}
        >
          <header className="help-head">
            <div>
              <strong>SubmitPro help</strong>
              <span>Quick answers about plans and the free trial</span>
            </div>
            <button type="button" className="help-x" aria-label="Close help" onClick={hide}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </header>

          <div className="help-log" ref={logRef} aria-live="polite">
            <p className="help-msg bot">{GREETING}</p>
            {msgs.length === 0 && (
              <div className="help-chips">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" className="help-chip" onClick={() => ask(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <p key={i} className={`help-msg ${m.role === "user" ? "me" : "bot"}`}>
                {m.text}
              </p>
            ))}
            {busy && (
              <p className="help-msg bot help-typing" aria-label="Writing an answer">
                <span />
                <span />
                <span />
              </p>
            )}
            {sentTo && <p className="help-msg bot">Thanks! We&apos;ll reply to {sentTo} soon.</p>}
            {offerEmail && !emailOpen && (
              <button type="button" className="help-link" onClick={openEmail}>
                Leave your email for a reply
              </button>
            )}
            {emailOpen && (
              <form className="help-form" onSubmit={sendEmail}>
                <label htmlFor={`${panelId}-q`}>Your question</label>
                <textarea
                  id={`${panelId}-q`}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={3}
                  maxLength={2000}
                  required
                />
                <label htmlFor={`${panelId}-e`}>Your email</label>
                <input
                  id={`${panelId}-e`}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={254}
                  placeholder="you@agency.com"
                  required
                />
                <div className="help-form-row">
                  <button type="submit" className="btn small" disabled={sending}>
                    {sending ? "Sending…" : "Send to the team"}
                  </button>
                  <button type="button" className="help-link" onClick={() => setEmailOpen(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
            {error && (
              <p className="help-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <form
            className="help-input"
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={MAX_CHARS}
              placeholder="Type your question"
              aria-label="Your question"
            />
            <button type="submit" className="help-send" aria-label="Send" disabled={busy || !draft.trim()}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
          <p className="help-foot">
            Answered by AI from our FAQ and can be wrong. Please don&apos;t share personal details.{" "}
            {!emailOpen && (
              <button type="button" className="help-link" onClick={openEmail}>
                Ask a person
              </button>
            )}
          </p>
        </section>
      )}

      <button
        ref={bubbleRef}
        type="button"
        className={`help-bubble${open ? " is-open" : ""}`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? "Close help" : "How can I help?"}
        onClick={() => (open ? hide() : show())}
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z"
              fill="currentColor"
            />
          </svg>
        )}
        <span className="help-bubble-text">{open ? "Close" : "How can I help?"}</span>
      </button>
    </div>
  );
}
