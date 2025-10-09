// src/pages/Pipeline.jsx
import React from "react";
import { http } from "../lib/http.js";
import { useNavigate } from "react-router-dom";
import { EmailComposer } from "../components/EmailComposer.jsx";

const STAGES = [
  { id: "RESEARCH", label: "Research" },
  { id: "CONTACTED", label: "Contacted" },
  { id: "INTERESTED", label: "Interested" },
  { id: "DILIGENCE", label: "Diligence" },
  { id: "CLOSED_WON", label: "Closed Won" },
  { id: "CLOSED_LOST", label: "Closed Lost" }
];

const byStage = (cards) =>
  STAGES.reduce((acc, s) => {
    acc[s.id] = cards.filter((c) => c.stage === s.id);
    return acc;
  }, {});

function computeNextStage(currentId, delta) {
  const idx = STAGES.findIndex((s) => s.id === currentId);
  const next = Math.min(STAGES.length - 1, Math.max(0, idx + delta));
  return STAGES[next].id;
}

function toCard(row) {
  return {
    id: row.id,
    stage: row.stage,
    name: `${row.first_name} ${row.last_name}`.trim(),
    firm: row.firm_name || "",
    tags: Array.isArray(row.tags) ? row.tags : []
  };
}

function DetailModal({ open, onClose, investor, investments, loading, error, onComposeEmail }) {
  const navigate = useNavigate();
  const [toast, setToast] = React.useState({ show: false, message: "", type: "success" });

  function showToast(message, type = "success") {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
  }

  async function handleCopyEmail() {
    try {
      if (!investor?.email) return;
      await navigator.clipboard.writeText(investor.email);
      showToast("Email copied to clipboard");
    } catch {
      showToast("Couldn't copy email", "error");
    }
  }

  async function handleAddNote() {
    const next = window.prompt("Add or edit note", investor?.notes || "");
    if (next == null) return;
    try {
      await http.patch(`/investors/${investor.id}`, { notes: next });
      if (investor) investor.notes = next;
      showToast("Note saved");
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to save note", "error");
    }
  }

  function handleSendSequence() {
    navigate("/sequences", {
      state: {
        prefill: {
          recipientEmail: investor?.email || "",
          recipientName: `${investor?.first_name ?? ""} ${investor?.last_name ?? ""}`.trim(),
          firm: investor?.firm_name || ""
        }
      }
    });
    onClose?.();
  }

  function handleSendEmail() {
    if (investor?.id) {
      onComposeEmail?.(investor.id);
    }
  }

  React.useEffect(() => {
    function onKey(e) { if (e.key === "Escape") onClose(); }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50" aria-modal="true" role="dialog" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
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
                    <div className="text-xl font-semibold">{investor.first_name} {investor.last_name}</div>
                    <div className="text-sm text-neutral-400">{investor.title || "Investor"} {investor.firm_name ? `· ${investor.firm_name}` : ""}</div>
                  </div>
                  <span className="text-[11px] px-2 py-1 rounded-full border border-neutral-800">{investor.stage}</span>
                </div>
                {investor.tags?.length ? (
                  <div className="mt-3 flex flex-wrap gap-1">{investor.tags.map((t) => (<span key={t} className="text-[11px] px-2 py-0.5 rounded-full border border-neutral-800">{t}</span>))}</div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
                  <div className="text-sm font-medium mb-2">Contact</div>
                  <div className="space-y-1 text-sm">
                    {investor.email && (<div className="flex justify-between gap-2"><span className="text-neutral-400">Email</span><a className="underline" href={`mailto:${investor.email}`}>{investor.email}</a></div>)}
                    {investor.phone && (<div className="flex justify-between gap-2"><span className="text-neutral-400">Phone</span><a className="underline" href={`tel:${investor.phone}`}>{investor.phone}</a></div>)}
                    <div className="flex gap-2">
                      {investor.linkedin && <a className="underline text-sm" href={investor.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
                      {investor.twitter && <a className="underline text-sm" href={investor.twitter} target="_blank" rel="noreferrer">Twitter</a>}
                      {investor.firm_website && <a className="underline text-sm" href={investor.firm_website} target="_blank" rel="noreferrer">Firm</a>}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
                  <div className="text-sm font-medium mb-2">Quick actions</div>
                  <div className="flex flex-wrap gap-2">
                    <button className="btn" onClick={handleSendEmail}>Send email</button>
                    <button className="btn" onClick={handleCopyEmail}>Copy email</button>
                    <button className="btn" onClick={handleAddNote}>Add note</button>
                    <button className="btn" onClick={handleSendSequence}>Send sequence</button>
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
                            {inv.ownership_pct != null ? (<span className="text-neutral-400"> · {parseFloat(inv.ownership_pct)}%</span>) : null}
                          </div>
                          <div className="text-neutral-500 text-xs">{inv.instrument || "—"} · {inv.date_invested}</div>
                        </div>
                        {inv.memo_url ? (<a href={inv.memo_url} target="_blank" rel="noreferrer" className="btn btn-ghost text-xs">Memo</a>) : null}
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
        <div className="fixed bottom-6 right-6 z-[60] animate-in slide-in-from-bottom-5 duration-300">
          <div className={["px-4 py-3 rounded-lg shadow-lg border backdrop-blur-sm", toast.type === "error" ? "bg-red-950/90 border-red-800 text-red-200" : "bg-neutral-900/90 border-neutral-700 text-neutral-100"].join(" ")}>
            <div className="flex items-center gap-2">
              {toast.type === "success" && (<svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>)}
              {toast.type === "error" && (<svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>)}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Card({ card, onDragStart, onKeyDragStart, onOpen }) {
  return (
    <div
      role="article"
      tabIndex={0}
      draggable
      onDoubleClick={() => onOpen(card.id)}
      onDragStart={(e) => onDragStart(e, card)}
      onKeyDown={(e) => onKeyDragStart?.(e, card)}
      className="rounded-lg border border-neutral-800 bg-neutral-900/60 p-3 shadow-sm hover:bg-neutral-900 transition-colors cursor-grab focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-medium">{card.name}</div>
      </div>
      {card.firm ? <div className="text-xs text-neutral-400">{card.firm}</div> : null}
      {card.tags?.length ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {card.tags.map((t) => (
            <span key={t} className="text-[10px] px-2 py-0.5 rounded-full border border-neutral-800 text-neutral-300">{t}</span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Column({ stage, cards, onDropCard, onNewCardSubmit, isDropTarget, setIsDropTarget, onOpenDetails }) {
  const [newName, setNewName] = React.useState("");
  const [newFirm, setNewFirm] = React.useState("");

  function handleDrop(e) {
    e.preventDefault();
    const payload = e.dataTransfer.getData("text/plain");
    if (!payload) return;
    const { id } = JSON.parse(payload);
    onDropCard(id, stage.id);
    setIsDropTarget(null);
  }

  return (
    <section
      onDragOver={(e) => { e.preventDefault(); setIsDropTarget(stage.id); }}
      onDragLeave={() => setIsDropTarget(null)}
      onDrop={handleDrop}
      className={["flex flex-col gap-3 rounded-xl border p-3 min-h-[360px]", "border-neutral-800 bg-neutral-950/40", isDropTarget === stage.id ? "ring-2 ring-indigo-500/40" : ""].join(" ")}
      aria-label={stage.label}
    >
      <header className="flex items-center justify-between">
        <div className="text-sm font-semibold">
          {stage.label} <span className="text-xs text-neutral-500">({cards.length})</span>
        </div>
        <details className="group">
          <summary className="list-none text-xs text-neutral-400 hover:text-neutral-200 cursor-pointer">+ Add</summary>
          <form
            className="mt-2 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = newName.trim();
              if (!trimmed) return;
              onNewCardSubmit({ displayName: trimmed, firmName: newFirm.trim(), stage: stage.id });
              setNewName("");
              setNewFirm("");
              e.currentTarget.closest("details")?.removeAttribute("open");
            }}
          >
            <input className="input" placeholder="Investor name (e.g., Jane Doe)" value={newName} onChange={(e) => setNewName(e.target.value)} />
            <input className="input" placeholder="Firm (optional)" value={newFirm} onChange={(e) => setNewFirm(e.target.value)} />
            <button className="btn btn-primary w-full" type="submit">Add to {stage.label}</button>
          </form>
        </details>
      </header>

      <div className="flex-1 flex flex-col gap-3">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            onOpen={onOpenDetails}
            onDragStart={(e, c) => {
              e.dataTransfer.setData("text/plain", JSON.stringify({ id: c.id }));
              e.dataTransfer.effectAllowed = "move";
            }}
            onKeyDragStart={(e, c) => {
              if (!e.altKey) return;
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                onDropCard(c.id, computeNextStage(stage.id, e.key === "ArrowRight" ? 1 : -1));
              }
            }}
          />
        ))}
        {!cards.length && (
          <div className="text-xs text-neutral-500 border border-dashed border-neutral-800 rounded-lg p-3 text-center">
            No cards here yet.
          </div>
        )}
      </div>
    </section>
  );
}

export default function Pipeline() {
  const [cards, setCards] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [isDropTarget, setIsDropTarget] = React.useState(null);
  const [toast, setToast] = React.useState({ show: false, message: "", type: "success" });
  const [openId, setOpenId] = React.useState(null);
  const [detail, setDetail] = React.useState({ investor: null, investments: [] });
  const [detailLoading, setDetailLoading] = React.useState(false);
  const [detailError, setDetailError] = React.useState("");
  const [compose, setCompose] = React.useState({ open: false, to: "", name: "" });

  function showToast(message, type = "success") {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
  }

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await http.get("/investors", { params: { limit: 200, offset: 0 } });
        const mapped = (data.items || []).map(toCard);
        if (alive) setCards(mapped);
      } catch (err) {
        setError(err?.response?.data?.error || "Failed to load pipeline.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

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

  async function moveCard(cardId, newStage) {
    const card = cards.find(c => c.id === cardId);
    const oldStage = card?.stage;
    const newStageLabel = STAGES.find(s => s.id === newStage)?.label;
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, stage: newStage } : c)));
    setIsDropTarget(null);
    try {
      await http.patch(`/investors/${cardId}/stage`, { stage: newStage });
      showToast(`Moved to ${newStageLabel}`);
    } catch (err) {
      const msg = err?.response?.data?.error || "Failed to move card.";
      setError(msg);
      showToast(msg, "error");
      setCards((prev) => prev.map((c) => c.id === cardId ? { ...c, stage: oldStage } : c));
    }
  }

  async function addCard({ displayName, firmName, stage }) {
    const [first, ...rest] = displayName.split(" ").filter(Boolean);
    const last = rest.length ? rest.join(" ") : "(Unknown)";
    try {
      const { data } = await http.post("/investors", { firstName: first || displayName, lastName: last, stage });
      const created = toCard({ ...data.investor, firm_name: firmName || "" });
      setCards((prev) => [created, ...prev]);
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to add investor.");
    }
  }

  async function onComposeEmail(id) {
    const base = cards.find(x => x.id === id);
    let email = "";
    let name = base?.name || "";
    try {
      const { data } = await http.get(`/investors/${id}`);
      email = data?.investor?.email || "";
      name = `${data?.investor?.first_name ?? ""} ${data?.investor?.last_name ?? ""}`.trim() || name;
    } catch {}
    setCompose({ open: true, to: email, name });
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Pipeline</h1>
        <div className="text-xs text-neutral-500">
          Tip: drag cards, double-click a card to view details, or use{" "}
          <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded">Alt</kbd>+
          <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded">←/→</kbd> to move focused card.
        </div>
      </header>

      {error ? (<div className="text-sm text-red-400 border border-red-500/40 rounded-lg px-3 py-2">{error}</div>) : null}

      {loading ? (
        <div className="text-sm text-neutral-400">Loading pipeline…</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {STAGES.map((stage) => (
            <Column
              key={stage.id}
              stage={stage}
              cards={byStage(cards)[stage.id] || []}
              onDropCard={moveCard}
              onNewCardSubmit={addCard}
              isDropTarget={isDropTarget}
              setIsDropTarget={setIsDropTarget}
              onOpenDetails={(id) => setOpenId(id)}
            />
          ))}
        </div>
      )}

      <DetailModal
        open={!!openId}
        onClose={() => setOpenId(null)}
        investor={detail.investor}
        investments={detail.investments}
        loading={detailLoading}
        error={detailError}
        onComposeEmail={onComposeEmail}
      />

      {/* Correct usage of shared EmailComposer */}
      <EmailComposer
        open={compose.open}
        to={compose.to}
        defaultName={compose.name}
        http={http}
        onClose={(ok) => {
          setCompose({ open: false, to: "", name: "" });
          if (ok) showToast("Email sent");
        }}
      />

      {toast.show && (
        <div className="fixed bottom-6 right-6 z-[60] animate-in slide-in-from-bottom-5 duration-300">
          <div className={["px-4 py-3 rounded-lg shadow-lg border backdrop-blur-sm", toast.type === "error" ? "bg-red-950/90 border-red-800 text-red-200" : "bg-neutral-900/90 border-neutral-700 text-neutral-100"].join(" ")}>
            <div className="flex items-center gap-2">
              {toast.type === "success" && (
                <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {toast.type === "error" && (
                <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
