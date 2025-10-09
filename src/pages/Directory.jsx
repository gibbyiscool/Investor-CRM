// src/pages/Directory.jsx
import React from "react";
import { http } from "../lib/http.js";

const STAGES = [
  { id: "RESEARCH", label: "Research" },
  { id: "CONTACTED", label: "Contacted" },
  { id: "INTERESTED", label: "Interested" },
  { id: "DILIGENCE", label: "Diligence" },
  { id: "CLOSED_WON", label: "Closed Won" },
  { id: "CLOSED_LOST", label: "Closed Lost" }
];

function stageLabel(id) {
  return STAGES.find(s => s.id === id)?.label || id;
}

// Reusable mini badge
function Badge({ children }) {
  return (
    <span className="text-[11px] px-2 py-0.5 rounded-full border border-neutral-800">
      {children}
    </span>
  );
}

// ----- Modal / Drawer (no hooks inside) -----
function DetailModal({
  open,
  onClose,
  investor,
  investments,
  loading,
  error,
  onCopyEmail,
  onAddNote,
}) {
  const [toast, setToast] = React.useState({ show: false, message: "", type: "success" });
  function showToast(message, type = "success") {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 2500);
  }

  async function handleCopyEmail() {
    try {
      await onCopyEmail?.(investor);
      showToast("Email copied to clipboard");
    } catch {
      showToast("Couldn't copy email", "error");
    }
  }
  async function handleAddNote() {
    const next = window.prompt("Add or edit note", investor?.notes || "");
    if (next == null) return;
    try {
      await onAddNote?.(investor, next);
      showToast("Note saved");
    } catch {
      showToast("Failed to save note", "error");
    }
  }

  React.useEffect(() => {
    function onKey(e) { if (e.key === "Escape") onClose?.(); }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50" aria-modal="true" role="dialog"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="absolute inset-0 bg-black/60" />
      <div className="absolute right-0 top-0 h-full w-full sm:w-[560px] bg-neutral-950 border-l border-neutral-800 shadow-2xl overflow-auto">
        <div className="p-5 border-b border-neutral-800 flex items-center justify-between sticky top-0 bg-neutral-950/95 backdrop-blur">
          <div className="text-lg font-semibold">Investor details</div>
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>

        <div className="p-5 space-y-5">
          {loading ? (
            <div className="text-sm text-neutral-400">Loading…</div>
          ) : error ? (
            <div className="text-sm text-red-400 border border-red-500/40 rounded-lg px-3 py-2">{error}</div>
          ) : investor ? (
            <>
              <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xl font-semibold">
                      {investor.first_name} {investor.last_name}
                    </div>
                    <div className="text-sm text-neutral-400">
                      {investor.title || "Investor"} {investor.firm_name ? `· ${investor.firm_name}` : ""}
                    </div>
                  </div>
                  <Badge>{investor.stage}</Badge>
                </div>
                {investor.tags?.length ? (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {investor.tags.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
                  <div className="text-sm font-medium mb-2">Contact</div>
                  <div className="space-y-1 text-sm">
                    {investor.email && (
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-400">Email</span>
                        <a className="underline" href={`mailto:${investor.email}`}>{investor.email}</a>
                      </div>
                    )}
                    {investor.phone && (
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-400">Phone</span>
                        <a className="underline" href={`tel:${investor.phone}`}>{investor.phone}</a>
                      </div>
                    )}
                    <div className="flex gap-2">
                      {investor.linkedin && <a className="underline text-sm" href={investor.linkedin} target="_blank">LinkedIn</a>}
                      {investor.twitter && <a className="underline text-sm" href={investor.twitter} target="_blank">Twitter</a>}
                      {investor.firm_website && <a className="underline text-sm" href={investor.firm_website} target="_blank">Firm</a>}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
                  <div className="text-sm font-medium mb-2">Quick actions</div>
                  <div className="flex flex-wrap gap-2">
                    <button className="btn" onClick={handleCopyEmail}>Copy email</button>
                    <button className="btn" onClick={handleAddNote}>Add note</button>
                  </div>
                </div>
              </div>

              {investor.notes && (
                <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
                  <div className="text-sm font-medium mb-2">Notes</div>
                  <p className="text-sm text-neutral-300 whitespace-pre-wrap">{investor.notes}</p>
                </div>
              )}

              <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
                <div className="text-sm font-medium mb-3">Investments</div>
                {investments?.length ? (
                  <div className="divide-y divide-neutral-800">
                    {investments.map((inv) => (
                      <div key={inv.id} className="py-2 text-sm flex items-center justify-between">
                        <div className="space-y-0.5">
                          <div className="text-neutral-200">
                            ${Number(inv.amount_usd).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                            {inv.ownership_pct != null ? (
                              <span className="text-neutral-400"> · {parseFloat(inv.ownership_pct)}%</span>
                            ) : null}
                          </div>
                          <div className="text-neutral-500 text-xs">
                            {inv.instrument || "—"} · {inv.date_invested}
                          </div>
                        </div>
                        {inv.memo_url ? (
                          <a href={inv.memo_url} target="_blank" className="btn btn-ghost text-xs">Memo</a>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-neutral-500">No investments recorded.</div>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {toast.show && (
        <div className="fixed bottom-6 right-6 z-[60]">
          <div className={[
              "px-4 py-3 rounded-lg shadow-lg border backdrop-blur-sm",
              toast.type === "error" 
                ? "bg-red-950/90 border-red-800 text-red-200" 
                : "bg-neutral-900/90 border-neutral-700 text-neutral-100"
            ].join(" ")}>
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ----- Page -----
export default function Directory() {
  const [q, setQ] = React.useState("");
  const [stage, setStage] = React.useState("");
  const [limit, setLimit] = React.useState(20);
  const [offset, setOffset] = React.useState(0);

  const [items, setItems] = React.useState([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  // details state
  const [openId, setOpenId] = React.useState(null);
  const [detail, setDetail] = React.useState({ investor: null, investments: [] });
  const [detailLoading, setDetailLoading] = React.useState(false);
  const [detailError, setDetailError] = React.useState("");

  // load list
  async function load() {
    setLoading(true);
    setError("");
    try {
      const { data } = await http.get("/investors", {
        params: {
          q: q || undefined,
          stage: stage || undefined,
          limit,
          offset
        }
      });
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to load directory.");
    } finally {
      setLoading(false);
    }
  }

  // initial + on filters/pagination
  React.useEffect(() => { load(); /* eslint-disable-next-line */ }, [stage, limit, offset]);

  // debounce search
  React.useEffect(() => {
    const t = setTimeout(() => { setOffset(0); load(); }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [q]);

  // details
  React.useEffect(() => {
    let alive = true;
    if (!openId) return;
    (async () => {
      try {
        setDetailLoading(true);
        setDetailError("");
        const { data } = await http.get(`/investors/${openId}`);
        if (!alive) return;
        setDetail({ investor: data.investor, investments: data.investments || [] });
      } catch (err) {
        if (!alive) return;
        setDetailError(err?.response?.data?.error || "Failed to load investor details.");
      } finally {
        if (alive) setDetailLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [openId]);

  // quick action callbacks (passed to modal)
  async function onCopyEmail(inv) {
    if (inv?.email) return navigator.clipboard.writeText(inv.email);
  }
  async function onAddNote(inv, note) {
    await http.patch(`/investors/${inv.id}`, { notes: note });
    setDetail((d) => ({ ...d, investor: { ...d.investor, notes: note } }));
  }

  // pagination helpers
  const page = Math.floor(offset / limit) + 1;
  const pages = Math.max(1, Math.ceil(total / limit));
  function next() { if (offset + limit < total) setOffset(offset + limit); }
  function prev() { if (offset - limit >= 0) setOffset(offset - limit); }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-semibold">Directory</h1>
        <p className="text-xs text-neutral-500">Search and filter all investors.</p>
      </header>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <input
          className="input w-full sm:w-72"
          placeholder="Search name, email, firm…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="flex gap-1 flex-wrap">
          <button
            onClick={() => setStage("")}
            className={["px-2 py-1 rounded-md text-xs border",
              !stage ? "border-indigo-500/60 text-indigo-300 bg-indigo-950/20" : "border-neutral-800"
            ].join(" ")}
          >
            All
          </button>
          {STAGES.map(s => (
            <button
              key={s.id}
              onClick={() => setStage(s.id)}
              className={["px-2 py-1 rounded-md text-xs border",
                stage === s.id ? "border-indigo-500/60 text-indigo-300 bg-indigo-950/20" : "border-neutral-800"
              ].join(" ")}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <select className="input !py-1 !px-2 !h-8" value={limit} onChange={(e)=>{ setOffset(0); setLimit(Number(e.target.value)); }}>
            {[10,20,50,100].map(n => <option key={n} value={n}>{n}/page</option>)}
          </select>
          <button className="btn btn-ghost !py-1 !px-2 !h-8" onClick={()=>{ setQ(""); setStage(""); setOffset(0); }}>
            Clear
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="rounded-xl border border-neutral-800 overflow-hidden">
        <div className="min-w-full overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-900/40">
              <tr className="text-left">
                <th className="px-4 py-2 border-b border-neutral-800">Name</th>
                <th className="px-4 py-2 border-b border-neutral-800">Firm</th>
                <th className="px-4 py-2 border-b border-neutral-800">Stage</th>
                <th className="px-4 py-2 border-b border-neutral-800">Email</th>
                <th className="px-4 py-2 border-b border-neutral-800">Tags</th>
                <th className="px-4 py-2 border-b border-neutral-800">Updated</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-6 text-neutral-400">Loading…</td></tr>
              ) : error ? (
                <tr><td colSpan={6} className="px-4 py-6 text-red-400">{error}</td></tr>
              ) : !items.length ? (
                <tr><td colSpan={6} className="px-4 py-6 text-neutral-500">No results.</td></tr>
              ) : (
                items.map(row => (
                  <tr key={row.id}
                      className="hover:bg-neutral-900/50 cursor-pointer"
                      onClick={() => setOpenId(row.id)}>
                    <td className="px-4 py-2">{row.first_name} {row.last_name} {row.title ? <span className="text-neutral-500">· {row.title}</span> : null}</td>
                    <td className="px-4 py-2">{row.firm_name || <span className="text-neutral-500">—</span>}</td>
                    <td className="px-4 py-2"><Badge>{row.stage}</Badge></td>
                    <td className="px-4 py-2">
                      {row.email ? <a className="underline" href={`mailto:${row.email}`}>{row.email}</a> : <span className="text-neutral-500">—</span>}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex flex-wrap gap-1">
                        {(row.tags || []).map((t) => <Badge key={t}>{t}</Badge>)}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-neutral-400">
                      {new Date(row.updated_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-neutral-800 text-xs text-neutral-400">
          <div>Page {page} of {pages} · {total} total</div>
          <div className="flex gap-2">
            <button className="btn btn-ghost" disabled={offset === 0} onClick={prev}>Prev</button>
            <button className="btn btn-ghost" disabled={offset + limit >= total} onClick={next}>Next</button>
          </div>
        </div>
      </div>

      {/* Details drawer */}
      <DetailModal
        open={!!openId}
        onClose={() => setOpenId(null)}
        investor={detail.investor}
        investments={detail.investments}
        loading={detailLoading}
        error={detailError}
        onCopyEmail={onCopyEmail}
        onAddNote={onAddNote}
      />
    </div>
  );
}
