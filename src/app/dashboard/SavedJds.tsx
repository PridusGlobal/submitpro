"use client";

import { useCallback, useEffect, useState } from "react";

type Item = { id: string; title: string; client: string; created_by: string; updated_at: string };

// Pick a saved job description to fill the form, or save the one that's pasted.
// In a team the list is shared by every recruiter.
export default function SavedJds({ jd, onPick }: { jd: string; onPick: (body: string) => void }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [shared, setShared] = useState(false);
  const [selected, setSelected] = useState("");
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(() => {
    fetch("/api/jds")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Could not load saved job descriptions.");
        setItems(d.jds);
        setShared(!!d.shared);
      })
      .catch((e) => {
        setItems([]);
        setMsg({ kind: "err", text: e instanceof Error ? e.message : "Could not load saved job descriptions." });
      });
  }, []);

  // The parent remounts this (key = team) when switching between personal account and a team
  useEffect(() => {
    load();
  }, [load]);

  async function pick(id: string) {
    setSelected(id);
    setMsg(null);
    if (!id) return;
    setBusy(true);
    try {
      const r = await fetch(`/api/jds?id=${encodeURIComponent(id)}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not open that job description.");
      onPick(d.jd.body);
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Could not open that job description." });
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/jds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, client, body: jd }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not save.");
      setItems((prev) => [d.jd, ...(prev ?? [])]);
      setSelected(d.jd.id);
      setSaving(false);
      setTitle("");
      setClient("");
      setMsg({ kind: "ok", text: shared ? "Saved for your whole team." : "Saved." });
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Could not save." });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!selected) return;
    const item = items?.find((i) => i.id === selected);
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch(`/api/jds?id=${encodeURIComponent(selected)}`, { method: "DELETE" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not delete.");
      setItems((prev) => (prev ?? []).filter((i) => i.id !== selected));
      setSelected("");
      setMsg({ kind: "ok", text: `Deleted "${item?.title ?? "job description"}".` });
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Could not delete." });
    } finally {
      setBusy(false);
    }
  }

  const canSave = jd.trim().length >= 50;

  return (
    <div className="saved-jds">
      <div className="saved-jds-row">
        <label className="saved-jds-pick">
          <span className="field-label">{shared ? "Team's saved job descriptions" : "Saved job descriptions"}</span>
          <select value={selected} onChange={(e) => pick(e.target.value)} disabled={busy || !items}>
            <option value="">
              {!items ? "Loading…" : items.length ? `Choose one (${items.length} saved)` : "None saved yet"}
            </option>
            {items?.map((i) => (
              <option key={i.id} value={i.id}>
                {i.title}
                {i.client ? ` · ${i.client}` : ""}
              </option>
            ))}
          </select>
        </label>
        {selected && (
          <button type="button" className="link-btn danger" onClick={remove} disabled={busy}>
            Delete
          </button>
        )}
        {!saving && (
          <button
            type="button"
            className="btn ghost small"
            onClick={() => setSaving(true)}
            disabled={!canSave || busy}
            title={canSave ? undefined : "Paste a job description first"}
          >
            Save this job description
          </button>
        )}
      </div>

      {saving && (
        <div className="saved-jds-save">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Job title, e.g. Senior AEM Developer"
            aria-label="Name for this job description"
          />
          <input
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder="Client (optional)"
            aria-label="Client"
          />
          <button type="button" className="btn small" onClick={save} disabled={busy || !title.trim()}>
            {busy ? "Saving…" : "Save"}
          </button>
          <button type="button" className="link-btn" onClick={() => setSaving(false)} disabled={busy}>
            Cancel
          </button>
        </div>
      )}
      {msg && <p className={msg.kind === "ok" ? "saved-ok" : "error"}>{msg.text}</p>}
    </div>
  );
}
