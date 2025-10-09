// src/pages/Dashboard.jsx
import React from "react";
import { http } from "../lib/http.js";

/* ----------------------- Generic Card Wrapper ----------------------- */
// Shows loading skeleton, error state (with retry), or children content.
function DashboardCard({ title, subtitle, loading, error, onRetry, children }) {
  return (
    <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/40">
      {(title || subtitle) && (
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm font-medium">{title}</div>
          {subtitle && <div className="text-xs text-neutral-500">{subtitle}</div>}
        </div>
      )}
      {loading ? (
        <SkeletonBlock />
      ) : error ? (
        <div className="text-sm">
          <div className="text-red-400 border border-red-500/40 rounded-lg px-3 py-2">
            {String(error)}
          </div>
          {onRetry && (
            <div className="mt-2">
              <button className="btn btn-ghost text-xs" onClick={onRetry}>Retry</button>
            </div>
          )}
        </div>
      ) : (
        children
      )}
    </div>
  );
}

/* ---------------------------- Small pieces --------------------------- */
function StatCard({ label, value, delta, hint }) {
  const positive = (delta ?? 0) >= 0;
  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-4">
      <div className="text-xs text-neutral-400">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <div className="text-2xl font-semibold">{value}</div>
        {typeof delta === "number" && (
          <span className={`text-xs ${positive ? "text-teal-400" : "text-red-400"}`}>
            {positive ? "▲" : "▼"} {Math.abs(delta)}%
          </span>
        )}
      </div>
      {hint && <div className="text-[11px] text-neutral-500 mt-1">{hint}</div>}
    </div>
  );
}

function Sparkline({ data = [], height = 40 }) {
  if (!data || !data.length) return <div className="h-10" />;
  const w = 120;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const pt = (v, i) => {
    const x = (i / (data.length - 1)) * (w - 4) + 2;
    const y = height - 2 - ((v - min) / (max - min || 1)) * (height - 6);
    return `${x},${y}`;
  };
  const d = `M ${data.map(pt).join(" L ")}`;
  const lastX = ((data.length - 1) / (data.length - 1)) * (w - 4) + 2;
  const lastY = height - 2 - ((data[data.length - 1] - min) / (max - min || 1)) * (height - 6);
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full h-10">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" className="text-neutral-500" />
      <circle cx={lastX} cy={lastY} r="2.5" className="fill-cyan-400" />
    </svg>
  );
}

function Row({ label, value, sub }) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <div className="text-sm">{label}</div>
        {sub && <div className="text-xs text-neutral-500">{sub}</div>}
      </div>
      <div className="text-sm text-neutral-300">{value}</div>
    </div>
  );
}

function MetricTile({ label, value, hint }) {
  return (
    <div className="rounded-lg border border-neutral-800 p-3">
      <div className="text-xs text-neutral-400 mb-1">{label}</div>
      <div className="text-lg">{value}</div>
      {hint ? <div className="text-[11px] text-neutral-500 mt-1">{hint}</div> : null}
    </div>
  );
}

function SkeletonBlock() {
  return (
    <div className="space-y-2">
      <div className="h-4 w-2/3 bg-neutral-800 rounded" />
      <div className="h-10 w-full bg-neutral-800/50 rounded" />
      <div className="h-3 w-1/2 bg-neutral-800 rounded" />
    </div>
  );
}
function SkeletonRow() {
  return (
    <div className="py-2">
      <div className="h-3 w-1/2 bg-neutral-800 rounded mb-1" />
      <div className="h-2 w-1/3 bg-neutral-900 rounded" />
    </div>
  );
}

/* ------------------------ Data fetching hook ------------------------- */
// No demo fallbacks. If request fails, data=null and error is set.
function useOverview(range = "7d") {
  const [state, setState] = React.useState({
    loading: true,
    error: "",
    data: null,
    lastLoadedAt: null,
  });

  const fetchOnce = React.useCallback(async () => {
    try {
      setState((s) => ({ ...s, loading: true, error: "" }));
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const { data } = await http.get("/analytics/overview", { params: { range, tz } });
      setState({ loading: false, error: "", data, lastLoadedAt: Date.now() });
    } catch (e) {
      setState({
        loading: false,
        data: null,
        lastLoadedAt: null,
        error: e?.response?.data?.error || "Failed to load dashboard data.",
      });
    }
  }, [range]);

  // Initial + manual refresh
  React.useEffect(() => { fetchOnce(); }, [fetchOnce]);

  // 15s polling when tab visible
  React.useEffect(() => {
    const tick = () => { if (document.visibilityState === "visible") fetchOnce(); };
    const id = setInterval(tick, 15000);
    const onVis = () => { if (document.visibilityState === "visible") fetchOnce(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
  }, [fetchOnce]);

  return { ...state, refresh: fetchOnce };
}

/* --------------------------- Main Dashboard -------------------------- */
export default function Dashboard() {
  const { loading, error, data, refresh } = useOverview("7d");

  // Helpers to make each card independent
  const guard = (fn) => {
    try {
      if (!data) throw new Error("No data");
      const val = fn(data);
      if (val == null) throw new Error("Missing data");
      return { ok: true, value: val };
    } catch (e) {
      return { ok: false, error: e.message || "Invalid data" };
    }
  };
  const fmt = (n) => (n == null ? "—" : Number(n).toLocaleString());
  const fmtPct = (n) =>
    n == null ? "—" : `${Number(n).toFixed(0)}%`;

  // Slice selectors per card (each card can fail independently)
  const sentSel         = guard(d => d.topStats?.sent);
  const openRateSel     = guard(d => d.topStats?.openRate);
  const replyRateSel    = guard(d => d.topStats?.replyRate);
  const meetingsSel     = guard(d => d.topStats?.meetings);
  const opensTrendSel   = guard(d => d.trends?.opensDaily || []);
  const repliesTrendSel = guard(d => d.trends?.repliesDaily || []);
  const funnelSel       = guard(d => d.funnel || []);
  const deliSel         = guard(d => d.deliverability || {});
  const tasksSel        = guard(d => d.tasksToday || []);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          {/* Optional global error ribbon */}
          {error ? (
            <div className="mt-2 text-xs text-red-300">
              {error}
            </div>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-neutral-400">Last 7 days</span>
          <button className="btn btn-ghost text-xs" onClick={refresh}>Refresh</button>
        </div>
      </div>

      {/* Top stats – each with independent error state */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          loading={loading && !sentSel.ok}
          error={!sentSel.ok ? (error || "Could not load 'Total sent'.") : ""}
          onRetry={refresh}
        >
          <StatCard
            label="Total sent"
            value={fmt(sentSel.value?.value)}
            delta={sentSel.value?.deltaPct ?? null}
            hint="vs. previous 7 days"
          />
        </DashboardCard>

        <DashboardCard
          loading={loading && !openRateSel.ok}
          error={!openRateSel.ok ? (error || "Could not load 'Open rate'.") : ""}
          onRetry={refresh}
        >
          <StatCard
            label="Open rate"
            value={fmtPct(openRateSel.value?.value)}
            delta={openRateSel.value?.deltaPct ?? null}
            hint="unique opens / delivered"
          />
        </DashboardCard>

        <DashboardCard
          loading={loading && !replyRateSel.ok}
          error={!replyRateSel.ok ? (error || "Could not load 'Reply rate'.") : ""}
          onRetry={refresh}
        >
          <StatCard
            label="Reply rate"
            value={fmtPct(replyRateSel.value?.value)}
            delta={replyRateSel.value?.deltaPct ?? null}
            hint="positive replies / delivered"
          />
        </DashboardCard>

        <DashboardCard
          loading={loading && !meetingsSel.ok}
          error={!meetingsSel.ok ? (error || "Could not load 'Meetings'.") : ""}
          onRetry={refresh}
        >
          <StatCard
            label="Meetings"
            value={fmt(meetingsSel.value?.value)}
            delta={meetingsSel.value?.deltaPct ?? null}
            hint="booked in CRM"
          />
        </DashboardCard>
      </div>

      {/* Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DashboardCard
          title="Opens trend"
          subtitle="daily"
          loading={loading && !opensTrendSel.ok}
          error={!opensTrendSel.ok ? (error || "Could not load opens trend.") : ""}
          onRetry={refresh}
        >
          <Sparkline data={opensTrendSel.value} />
        </DashboardCard>

        <DashboardCard
          title="Replies trend"
          subtitle="daily"
          loading={loading && !repliesTrendSel.ok}
          error={!repliesTrendSel.ok ? (error || "Could not load replies trend.") : ""}
          onRetry={refresh}
        >
          <Sparkline data={repliesTrendSel.value} />
        </DashboardCard>
      </div>

      {/* Funnel + Deliverability */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DashboardCard
          title="Outreach funnel"
          loading={loading && !funnelSel.ok}
          error={!funnelSel.ok ? (error || "Could not load funnel.") : ""}
          onRetry={refresh}
        >
          <div className="space-y-2">
            {(funnelSel.value || []).map((f, i, arr) => {
              const max = Math.max(...arr.map((x) => x.value || 0), 1);
              const pct = Math.round(((f.value || 0) / max) * 100);
              return (
                <div key={f.stage}>
                  <div className="flex justify-between text-xs text-neutral-400">
                    <span>{f.stage}</span>
                    <span>{fmt(f.value)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-neutral-800 overflow-hidden">
                    <div className="h-2 bg-gradient-to-r from-violet-500 to-cyan-400" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {!loading && (!funnelSel.value || !funnelSel.value.length) && (
              <div className="text-sm text-neutral-500">No data in range.</div>
            )}
          </div>
        </DashboardCard>

        <DashboardCard
          title="Deliverability health"
          loading={loading && !deliSel.ok}
          error={!deliSel.ok ? (error || "Could not load deliverability.") : ""}
          onRetry={refresh}
        >
          <div className="grid grid-cols-2 gap-3">
            <MetricTile label="Bounce rate"    value={fmtPct(deliSel.value?.bouncePct)}    hint="target < 2%" />
            <MetricTile label="Complaint rate" value={fmtPct(deliSel.value?.complaintPct)} hint="target < 0.3%" />
            <MetricTile label="Open rate"      value={fmtPct(deliSel.value?.openPct)} />
            <MetricTile label="Click rate"     value={fmtPct(deliSel.value?.clickPct)} />
          </div>
        </DashboardCard>
      </div>

      {/* Tasks preview (placeholder) */}
      <DashboardCard
        title="Today’s tasks"
        loading={loading && !tasksSel.ok}
        error={!tasksSel.ok ? (error || "Could not load tasks.") : ""}
        onRetry={refresh}
      >
        <div className="divide-y divide-neutral-800">
          {loading && !(tasksSel.value?.length > 0) ? (
            <>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </>
          ) : tasksSel.value?.length ? (
            tasksSel.value.map((t) => (
              <Row key={t.id} label={t.label} sub={t.sub} value={t.dueAt} />
            ))
          ) : (
            <div className="text-sm text-neutral-500 py-2">No tasks for today.</div>
          )}
        </div>
      </DashboardCard>
    </div>
  );
}
