// src/pages/Sequences.jsx
import React from "react";
import { useLocation } from "react-router-dom";
import { http } from "../lib/http.js";


/** Step helpers */
const STEP_TYPES = [
  { id: "EMAIL", label: "Email" },
  { id: "WAIT", label: "Wait" },
];
const newEmailStep = () => ({
  id: crypto.randomUUID(),
  type: "EMAIL",
  subject: "Quick intro: {{first_name}} × {{firm}}",
  format: "text",                 // "text" | "html"
  bodyText:
    "Hey {{first_name}},\n\n" +
    "I’m {{my_name}} ({{company}}). We’re working on {{one_liner}}.\n" +
    "Saw your recent investment in {{last_investment}} and thought there could be a fit.\n\n" +
    "Open to a quick chat?\n\n" +
    "— {{my_name}}",
  bodyHtml:
    "<p>Hey {{first_name}},</p>" +
    "<p>I’m {{my_name}} ({{company}}). We’re working on {{one_liner}}.</p>" +
    "<p>Saw your recent investment in {{last_investment}} and thought there could be a fit.</p>" +
    "<p>Open to a quick chat?</p>" +
    "<p>— {{my_name}}</p>",
});

const newWaitStep = () => ({
  id: crypto.randomUUID(),
  type: "WAIT",
  days: 3,
});

function Badge({ children }) {
  return <span className="text-[11px] px-2 py-0.5 rounded-full border border-neutral-800">{children}</span>;
}

function StepRow({ step, index, onChange, onRemove, onMove }) {
  const [showPreview, setShowPreview] = React.useState(false);

  const tokensHelp = (
    <div className="text-[11px] text-neutral-500">
      Tokens: {"{{first_name}} {{last_name}} {{firm}} {{last_investment}} {{my_name}} {{company}} {{one_liner}}"}
    </div>
  );

  return (
    <div className="rounded-lg border border-neutral-800 p-3 bg-neutral-900/40">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] px-2 py-0.5 rounded-full border border-neutral-800">Step {index + 1}</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full border border-neutral-800">{step.type}</span>
          {step.type === "EMAIL" && (
            <div className="ml-2 flex items-center gap-2 text-xs">
              <span className="text-neutral-400">Format</span>
              <select
                className="input !py-1 !px-2 !h-7"
                value={step.format || "text"}
                onChange={(e) => onChange(index, { ...step, format: e.target.value })}
              >
                <option value="text">Plain text</option>
                <option value="html">HTML</option>
              </select>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost text-xs" onClick={() => onMove(index, -1)} disabled={index === 0}>↑</button>
          <button className="btn btn-ghost text-xs" onClick={() => onMove(index, +1)} disabled={false}>↓</button>
          <button className="btn btn-ghost text-xs" onClick={() => onRemove(index)}>Remove</button>
        </div>
      </div>

      {step.type === "EMAIL" ? (
        <div className="space-y-2">
          <input
            className="input"
            placeholder="Subject"
            value={step.subject}
            onChange={(e) => onChange(index, { ...step, subject: e.target.value })}
          />

          {/* Editors */}
          {step.format === "html" ? (
            <>
              <textarea
                className="input font-mono min-h-[160px]"
                placeholder="HTML body (supports tokens)"
                value={step.bodyHtml ?? ""}
                onChange={(e) => onChange(index, { ...step, bodyHtml: e.target.value })}
              />
              <div className="flex items-center justify-between">
                {tokensHelp}
                <button
                  type="button"
                  className="btn btn-ghost text-xs"
                  onClick={() => setShowPreview((s) => !s)}
                >
                  {showPreview ? "Hide preview" : "Show preview"}
                </button>
              </div>
              {showPreview && (
                <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-3">
                  <div
                    className="prose prose-invert max-w-none text-sm"
                    // NOTE: preview only; actual sending should sanitize on server
                    dangerouslySetInnerHTML={{ __html: step.bodyHtml || "" }}
                  />
                </div>
              )}
            </>
          ) : (
            <>
              <textarea
                className="input min-h-[140px]"
                placeholder="Plain text body (supports tokens)"
                value={step.bodyText ?? ""}
                onChange={(e) => onChange(index, { ...step, bodyText: e.target.value })}
              />
              {tokensHelp}
            </>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <span className="text-sm">Wait</span>
          <input
            type="number"
            min={1}
            className="input w-20"
            value={step.days}
            onChange={(e) => onChange(index, { ...step, days: Math.max(1, Number(e.target.value || 1)) })}
          />
          <span className="text-sm">day(s)</span>
        </div>
      )}
    </div>
  );
}


export default function Sequences() {
  const location = useLocation();
  const prefill = location.state?.prefill || null;

  // list state
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  // editor state
  const [editing, setEditing] = React.useState(null); // sequence object or null
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState("");

  const emptySequence = React.useMemo(
    () => ({
      id: null,
      name: "New outreach sequence",
      description: "",
      isActive: false,
      stopOnReply: true,
      dailyCap: 100,
      quietHours: { start: "20:00", end: "08:00" },
      steps: [newEmailStep(), newWaitStep(), newEmailStep()],
    }),
    []
  );

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await http.get("/sequences");
        if (!alive) return;
        setItems(data.items || []);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.error || "Failed to load sequences.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => (alive = false);
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  }

  function startNew() {
    setEditing(structuredClone(emptySequence));
  }

  function editExisting(seq) {
    // Make a safe, editable copy
    setEditing(JSON.parse(JSON.stringify(seq)));
  }

  function changeMeta(patch) {
    setEditing((s) => ({ ...s, ...patch }));
  }

  function changeQuietHours(which, val) {
    setEditing((s) => ({ ...s, quietHours: { ...(s.quietHours || {}), [which]: val } }));
  }

  function addStep(kind) {
    setEditing((s) => ({
      ...s,
      steps: [...s.steps, kind === "EMAIL" ? newEmailStep() : newWaitStep()],
    }));
  }

  function changeStep(index, next) {
    setEditing((s) => {
      const steps = s.steps.slice();
      steps[index] = next;
      return { ...s, steps };
    });
  }

  function removeStep(index) {
    setEditing((s) => {
      const steps = s.steps.slice();
      steps.splice(index, 1);
      return { ...s, steps };
    });
  }

  function moveStep(index, delta) {
    setEditing((s) => {
      const steps = s.steps.slice();
      const next = index + delta;
      if (next < 0 || next >= steps.length) return s;
      [steps[index], steps[next]] = [steps[next], steps[index]];
      return { ...s, steps };
    });
  }

  async function saveSequence() {
    if (!editing) return;
    setSaving(true);
    try {
      if (editing.id) {
        const { data } = await http.patch(`/sequences/${editing.id}`, editing);
        setItems((prev) => prev.map((x) => (x.id === editing.id ? data.sequence : x)));
        showToast("Sequence updated");
        setEditing(null);
      } else {
        const { data } = await http.post(`/sequences`, editing);
        setItems((prev) => [data.sequence, ...prev]);
        showToast("Sequence created");
        setEditing(null);
      }
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to save sequence");
    } finally {
      setSaving(false);
    }
  }

  async function startForRecipient(seq, recipient) {
    try {
      await http.post(`/sequences/${seq.id}/start`, {
        recipientEmail: recipient.recipientEmail || "",
        recipientName: recipient.recipientName || "",
        firm: recipient.firm || "",
      });
      showToast("Sequence started");
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to start sequence");
    }
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Sequences</h1>
          <p className="text-xs text-neutral-500">Automate multi-step investor outreach with caps & quiet hours.</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-primary" onClick={startNew}>New sequence</button>
        </div>
      </header>

      {/* Prefill start panel (arrived from Pipeline -> Send sequence) */}
      {prefill && (
        <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
          <div className="text-sm font-medium mb-2">Start a sequence for:</div>
          <div className="text-sm text-neutral-200">{prefill.recipientName || "Unknown"} · {prefill.recipientEmail || "no-email"}</div>
          <div className="text-xs text-neutral-500 mb-3">{prefill.firm || "—"}</div>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-neutral-400">Choose sequence:</span>
            {items.length ? (
              items.map((seq) => (
                <button key={seq.id} className="btn btn-ghost text-xs" onClick={() => startForRecipient(seq, prefill)}>
                  {seq.name}
                </button>
              ))
            ) : (
              <span className="text-xs text-neutral-500">No sequences yet</span>
            )}
          </div>
        </div>
      )}

      {/* List */}
      <div className="rounded-xl border border-neutral-800 overflow-hidden">
        <div className="min-w-full overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-900/40">
              <tr className="text-left">
                <th className="px-4 py-2 border-b border-neutral-800">Name</th>
                <th className="px-4 py-2 border-b border-neutral-800">Steps</th>
                <th className="px-4 py-2 border-b border-neutral-800">Cap / Quiet hours</th>
                <th className="px-4 py-2 border-b border-neutral-800">Stop on reply</th>
                <th className="px-4 py-2 border-b border-neutral-800">Status</th>
                <th className="px-4 py-2 border-b border-neutral-800"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-6 text-neutral-400">Loading…</td></tr>
              ) : error ? (
                <tr><td colSpan={6} className="px-4 py-6 text-red-400">{error}</td></tr>
              ) : !items.length ? (
                <tr><td colSpan={6} className="px-4 py-6 text-neutral-500">No sequences yet.</td></tr>
              ) : (
                items.map((seq) => (
                  <tr key={seq.id} className="hover:bg-neutral-900/50">
                    <td className="px-4 py-2">
                      <div className="font-medium">{seq.name}</div>
                      <div className="text-xs text-neutral-500">{seq.description || "—"}</div>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex flex-wrap gap-1">
                        {seq.steps?.map((s, i) => <Badge key={i}>{s.type}</Badge>)}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-neutral-400">
                      {seq.dailyCap ?? 0}/day · {seq.quietHours?.start || "—"}–{seq.quietHours?.end || "—"}
                    </td>
                    <td className="px-4 py-2">{seq.stopOnReply ? "Yes" : "No"}</td>
                    <td className="px-4 py-2">{seq.isActive ? <Badge>Active</Badge> : <Badge>Draft</Badge>}</td>
                    <td className="px-4 py-2">
                      <div className="flex gap-2">
                        <button className="btn btn-ghost text-xs" onClick={() => editExisting(seq)}>Edit</button>
                        {prefill && <button className="btn btn-ghost text-xs" onClick={() => startForRecipient(seq, prefill)}>Start for contact</button>}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor drawer */}
      {editing && (
        <div className="fixed inset-0 z-50" aria-modal="true" role="dialog"
             onClick={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="absolute right-0 top-0 h-full w-full sm:w-[640px] bg-neutral-950 border-l border-neutral-800 shadow-2xl overflow-auto">
            <div className="p-5 border-b border-neutral-800 flex items-center justify-between sticky top-0 bg-neutral-950/95 backdrop-blur">
              <div className="text-lg font-semibold">{editing.id ? "Edit sequence" : "New sequence"}</div>
              <div className="flex items-center gap-2">
                <button className="btn btn-ghost" onClick={() => setEditing(null)}>Close</button>
                <button className="btn btn-primary" disabled={saving} onClick={saveSequence}>
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </div>

            <div className="p-5 space-y-5">
              <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="label">Name</label>
                    <input className="input" value={editing.name} onChange={(e)=>changeMeta({ name: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Status</label>
                    <select className="input" value={editing.isActive ? "active" : "draft"} onChange={(e)=>changeMeta({ isActive: e.target.value === "active" })}>
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Description</label>
                  <textarea className="input min-h-[90px]" value={editing.description} onChange={(e)=>changeMeta({ description: e.target.value })} />
                </div>
              </div>

              <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Daily send cap</label>
                  <input type="number" min={1} className="input" value={editing.dailyCap}
                         onChange={(e)=>changeMeta({ dailyCap: Math.max(1, Number(e.target.value || 1)) })} />
                </div>
                <div>
                  <label className="label">Stop on reply</label>
                  <select className="input" value={editing.stopOnReply ? "yes" : "no"} onChange={(e)=>changeMeta({ stopOnReply: e.target.value === "yes" })}>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div>
                  <label className="label">Quiet hours (start)</label>
                  <input type="time" className="input" value={editing.quietHours?.start || ""} onChange={(e)=>changeQuietHours("start", e.target.value)} />
                </div>
                <div>
                  <label className="label">Quiet hours (end)</label>
                  <input type="time" className="input" value={editing.quietHours?.end || ""} onChange={(e)=>changeQuietHours("end", e.target.value)} />
                </div>
              </div>

              <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-medium">Steps</div>
                  <div className="flex gap-2">
                    <button className="btn btn-ghost text-xs" onClick={() => addStep("EMAIL")}>+ Email</button>
                    <button className="btn btn-ghost text-xs" onClick={() => addStep("WAIT")}>+ Wait</button>
                  </div>
                </div>

                <div className="space-y-3">
                  {editing.steps.map((s, i) => (
                    <StepRow
                      key={s.id}
                      step={s}
                      index={i}
                      onChange={changeStep}
                      onRemove={removeStep}
                      onMove={moveStep}
                    />
                  ))}
                  {!editing.steps.length && (
                    <div className="text-xs text-neutral-500 border border-dashed border-neutral-800 rounded-lg p-3 text-center">
                      No steps yet.
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
                <div className="text-sm font-medium mb-2">Personalization tokens</div>
                <div className="text-xs text-neutral-400">
                  Available tokens: <code className="px-1 py-0.5 bg-neutral-800 rounded">{"{{first_name}}"}</code>,{" "}
                  <code className="px-1 py-0.5 bg-neutral-800 rounded">{"{{last_name}}"}</code>,{" "}
                  <code className="px-1 py-0.5 bg-neutral-800 rounded">{"{{firm}}"}</code>,{" "}
                  <code className="px-1 py-0.5 bg-neutral-800 rounded">{"{{last_investment}}"}</code>,{" "}
                  <code className="px-1 py-0.5 bg-neutral-800 rounded">{"{{my_name}}"}</code>,{" "}
                  <code className="px-1 py-0.5 bg-neutral-800 rounded">{"{{company}}"}</code>,{" "}
                  <code className="px-1 py-0.5 bg-neutral-800 rounded">{"{{one_liner}}"}</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-[60]">
          <div className="px-4 py-3 rounded-lg shadow-lg border backdrop-blur-sm bg-neutral-900/90 border-neutral-700 text-neutral-100">
            <span className="text-sm font-medium">{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
