// src/pages/Settings.jsx
import React from "react";
import { http } from "../lib/http.js";

function useDebouncedCallback(cb, delay = 600) {
  const timer = React.useRef();
  return React.useCallback((...args) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => cb(...args), delay);
  }, [cb, delay]);
}

function Section({ title, description, actions, children }) {
  return (
    <section className="rounded-xl border border-neutral-800 bg-neutral-950/40">
      <div className="p-5 border-b border-neutral-800 flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">{title}</div>
          {description ? <p className="text-xs text-neutral-400 mt-1">{description}</p> : null}
        </div>
        {actions}
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </section>
  );
}

function Row({ label, hint, children }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint ? <div className="text-xs text-neutral-400 mt-0.5">{hint}</div> : null}
      </div>
      <div className="sm:col-span-2">{children}</div>
    </div>
  );
}

function Input(props) {
  return <input {...props} className={["input w-full", props.className].filter(Boolean).join(" ")} />;
}
function Textarea(props) {
  return <textarea {...props} className={["input w-full min-h-[90px]", props.className].filter(Boolean).join(" ")} />;
}
function Select(props) {
  return <select {...props} className={["input w-full", props.className].filter(Boolean).join(" ")} />;
}
function Switch({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={["inline-flex h-6 w-11 items-center rounded-full transition-colors", checked ? "bg-indigo-600" : "bg-neutral-700"].join(" ")}
      aria-pressed={checked}
    >
      <span className={["inline-block h-5 w-5 transform rounded-full bg-white transition", checked ? "translate-x-5" : "translate-x-1"].join(" ")} />
    </button>
  );
}

function shallowClone(obj) {
  return JSON.parse(JSON.stringify(obj || {}));
}

export default function SettingsPage() {
  const [settings, setSettings] = React.useState(null);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");
  const [toast, setToast] = React.useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 2200);
  };

  // Load settings
  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setError("");
        const { data } = await http.get("/settings");
        if (alive) setSettings(data.settings);
      } catch (e) {
        if (alive) setError(e?.response?.data?.error || "Failed to load settings.");
      }
    })();
    return () => { alive = false; };
  }, []);

  const debouncedSave = useDebouncedCallback(async (patch) => {
    try {
      setSaving(true); setError("");
      const { data } = await http.patch("/settings", patch);
      setSettings(data.settings);
      showToast("Saved");
    } catch (e) {
      setError(e?.response?.data?.error || "Failed to save settings.");
      showToast("Failed to save", "error");
    } finally {
      setSaving(false);
    }
  }, 600);

  function updateSettings(patch) {
    setSettings((prev) => {
      const copy = shallowClone(prev);
      function merge(target, src) {
        if (Array.isArray(src)) return src.slice();
        if (src && typeof src === "object") {
          const out = { ...(target || {}) };
          for (const k of Object.keys(src)) out[k] = merge(out[k], src[k]);
          return out;
        }
        return src;
      }
      const next = merge(copy, patch);
      debouncedSave(patch);
      return next;
    });
  }

  // Helpers
  const ui = settings?.ui || {};
  const pipeline = settings?.pipeline || {};
  const outreach = settings?.outreach || {};
  const sequenceEngine = settings?.sequenceEngine || {};
  const deliverability = settings?.deliverability || {};
  const mailer = settings?.mailer || {};
  const branding = settings?.branding || {};
  const templates = settings?.templates || {};

  // Pipeline stage actions
  async function addStage(label) {
    const trimmed = (label || "").trim();
    if (!trimmed) return;
    try {
      const { data } = await http.post("/settings/stages", { label: trimmed });
      const fresh = await http.get("/settings/stages");
      updateSettings({ pipeline: { stages: fresh.data.items } });
      showToast(`Added "${data.item.label}"`);
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to add stage", "error");
    }
  }
  async function deleteStage(key) {
    try {
      await http.delete(`/settings/stages/${encodeURIComponent(key)}`);
      const fresh = await http.get("/settings/stages");
      updateSettings({ pipeline: { stages: fresh.data.items } });
      showToast("Stage deleted");
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to delete stage", "error");
    }
  }
  async function moveStage(key, delta) {
    const list = (pipeline.stages || []).slice().sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    const idx = list.findIndex((s) => s.key === key);
    if (idx < 0) return;
    const swapIdx = idx + delta;
    if (swapIdx < 0 || swapIdx >= list.length) return;
    const a = list[idx], b = list[swapIdx];
    try {
      await Promise.all([
        http.patch(`/settings/stages/${a.key}`, { position: b.position }),
        http.patch(`/settings/stages/${b.key}`, { position: a.position })
      ]);
      const fresh = await http.get("/settings/stages");
      updateSettings({ pipeline: { stages: fresh.data.items } });
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to reorder", "error");
    }
  }

  // Template editor modal
  const [tplModal, setTplModal] = React.useState({ open: false, key: "", draft: null });
  function openTplEditor(key) {
    const base = templates[key];
    setTplModal({ open: true, key, draft: shallowClone(base) });
  }
  function closeTplEditor() {
    setTplModal({ open: false, key: "", draft: null });
  }
  async function saveTpl() {
    const { key, draft } = tplModal;
    try {
      await http.patch(`/settings/templates/${encodeURIComponent(key)}`, draft);
      const { data } = await http.get("/settings");
      setSettings(data.settings);
      showToast("Template saved");
      closeTplEditor();
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to save template", "error");
    }
  }
  async function deleteTpl(key) {
    if (!confirm("Delete this template?")) return;
    try {
      await http.delete(`/settings/templates/${encodeURIComponent(key)}`);
      const { data } = await http.get("/settings");
      setSettings(data.settings);
      showToast("Template deleted");
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to delete template", "error");
    }
  }
  async function createTpl() {
    const name = prompt("Template name?");
    if (!name) return;
    const subject = prompt("Default subject?") || "";
    try {
      await http.post("/settings/templates", { key: name, name, subject, html: "", fields: [], version: 1 });
      const { data } = await http.get("/settings");
      setSettings(data.settings);
      showToast("Template created");
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to create template", "error");
    }
  }

  if (!settings) {
    return (
      <div className="space-y-4">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Settings</h1>
        </header>
        {error ? (
          <div className="text-sm text-red-400 border border-red-500/40 rounded-lg px-3 py-2">{error}</div>
        ) : (
          <div className="text-sm text-neutral-400">Loading…</div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Settings</h1>
        <div className="text-xs text-neutral-500">{saving ? "Saving…" : `Last updated: ${new Date(settings.updatedAt || Date.now()).toLocaleString()}`}</div>
      </header>

      {error ? <div className="text-sm text-red-400 border border-red-500/40 rounded-lg px-3 py-2">{error}</div> : null}

      {/* Branding: NO logo toggle here, just the URL and visuals */}
      <Section title="Branding" description="Brand values used by email templates and the UI builder header.">
        <Row label="Header Text">
          <Input
            value={branding.headerText || ""}
            onChange={(e) => updateSettings({ branding: { ...branding, headerText: e.target.value } })}
            placeholder="TechBrew"
          />
        </Row>
        <Row label="Header Tagline">
          <Input
            value={branding.headerTagline || ""}
            onChange={(e) => updateSettings({ branding: { ...branding, headerTagline: e.target.value } })}
            placeholder="Transforming the Industry"
          />
        </Row>
        <Row label="Gradient">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex gap-2">
              <input
                type="color"
                value={branding.headerGradientStart || "#667eea"}
                onChange={(e) => updateSettings({ branding: { ...branding, headerGradientStart: e.target.value } })}
                className="h-10 w-20 rounded border border-neutral-700"
              />
              <Input
                value={branding.headerGradientStart || "#667eea"}
                onChange={(e) => updateSettings({ branding: { ...branding, headerGradientStart: e.target.value } })}
              />
            </div>
            <div className="flex gap-2">
              <input
                type="color"
                value={branding.headerGradientEnd || "#764ba2"}
                onChange={(e) => updateSettings({ branding: { ...branding, headerGradientEnd: e.target.value } })}
                className="h-10 w-20 rounded border border-neutral-700"
              />
              <Input
                value={branding.headerGradientEnd || "#764ba2"}
                onChange={(e) => updateSettings({ branding: { ...branding, headerGradientEnd: e.target.value } })}
              />
            </div>
          </div>
        </Row>
        <Row label="Logo URL" hint="Public, non-expiring PNG/JPG. (WebP is not recommended for email clients.)">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              value={branding.logoUrl || ""}
              onChange={(e) => updateSettings({ branding: { ...branding, logoUrl: e.target.value.trim() } })}
              placeholder="https://cdn.example.com/logo.png"
            />
            <div className="flex items-center gap-3">
              <span className="text-xs text-neutral-400">Preview:</span>
              <div className="h-10 w-10 rounded bg-white border border-neutral-200 overflow-hidden flex items-center justify-center">
                {branding.logoUrl ? (
                  <img
                    src={branding.logoUrl}
                    alt="Logo"
                    style={{ maxWidth: "100%", maxHeight: "100%", display: "block" }}
                    onError={(e) => (e.currentTarget.style.opacity = 0.3)}
                  />
                ) : (
                  <div className="text-[10px] text-neutral-400">No URL</div>
                )}
              </div>
            </div>
          </div>
        </Row>
        <Row label="Logo Alt">
          <Input
            value={branding.logoAlt || "Company Logo"}
            onChange={(e) => updateSettings({ branding: { ...branding, logoAlt: e.target.value } })}
          />
        </Row>
        <Row label="Logo Width (px)">
          <Input
            value={String(branding.logoWidth ?? 120)}
            onChange={(e) => updateSettings({ branding: { ...branding, logoWidth: Number(e.target.value.replace(/\D/g, "") || 0) || 120 } })}
            placeholder="120"
          />
        </Row>
      </Section>

      {/* UI */}
      <Section title="UI" description="Theme and density preferences for the app.">
        <Row label="Theme">
          <Select
            value={ui.theme || "dark"}
            onChange={(e) => updateSettings({ ui: { ...ui, theme: e.target.value } })}
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
            <option value="system">System</option>
          </Select>
        </Row>
        <Row label="Density">
          <Select
            value={ui.density || "comfortable"}
            onChange={(e) => updateSettings({ ui: { ...ui, density: e.target.value } })}
          >
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </Select>
        </Row>
      </Section>

      {/* Pipeline */}
      <Section
        title="Pipeline Stages"
        description="Manage the stages shown in the Kanban pipeline."
        actions={
          <button className="btn btn-primary" onClick={() => {
            const label = prompt("New stage label?");
            if (label) addStage(label);
          }}>Add Stage</button>
        }
      >
        <div className="space-y-2">
          {(pipeline.stages || []).sort((a, b) => (a.position ?? 0) - (b.position ?? 0)).map((s) => (
            <div key={s.key} className="flex items-center justify-between border border-neutral-800 rounded-lg p-2">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">{s.label}</span>
                <span className="text-xs text-neutral-500">({s.key})</span>
                <span className="text-xs text-neutral-500">pos {s.position}</span>
              </div>
              <div className="flex items-center gap-2">
                <button className="btn btn-ghost text-xs" onClick={() => moveStage(s.key, -1)}>↑</button>
                <button className="btn btn-ghost text-xs" onClick={() => moveStage(s.key, +1)}>↓</button>
                <button className="btn btn-ghost text-xs" onClick={async () => {
                  const label = prompt("Rename stage label", s.label);
                  if (!label) return;
                  await http.patch(`/settings/stages/${encodeURIComponent(s.key)}`, { label });
                  const fresh = await http.get("/settings/stages");
                  updateSettings({ pipeline: { stages: fresh.data.items } });
                }}>Rename</button>
                <button className="btn text-xs" onClick={() => deleteStage(s.key)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Outreach */}
      <Section title="Outreach" description="Controls for caps, quiet hours, and retries used by sequences and manual sends.">
        <Row label="Daily Send Cap">
          <Input
            value={String(outreach.dailySendCap ?? 150)}
            onChange={(e) => updateSettings({ outreach: { ...outreach, dailySendCap: Number(e.target.value.replace(/\D/g, "") || 0) || 0 } })}
            placeholder="150"
          />
        </Row>
        <Row label="Per-Minute Cap" hint="Soft throttle to prevent bursts.">
          <Input
            value={String(outreach.perMinuteCap ?? 30)}
            onChange={(e) => updateSettings({ outreach: { ...outreach, perMinuteCap: Number(e.target.value.replace(/\D/g, "") || 0) || 0 } })}
            placeholder="30"
          />
        </Row>
        <Row label="Max Parallel Sends">
          <Input
            value={String(outreach.maxParallel ?? 5)}
            onChange={(e) => updateSettings({ outreach: { ...outreach, maxParallel: Number(e.target.value.replace(/\D/g, "") || 0) || 0 } })}
            placeholder="5"
          />
        </Row>
        <Row label="Quiet Hours (start → end)" hint="Local time 24h, e.g., 20:00 → 08:00">
          <div className="grid grid-cols-2 gap-3">
            <Input
              value={outreach.quietHours?.start || "20:00"}
              onChange={(e) => updateSettings({ outreach: { ...outreach, quietHours: { ...(outreach.quietHours || {}), start: e.target.value } } })}
              placeholder="20:00"
            />
            <Input
              value={outreach.quietHours?.end || "08:00"}
              onChange={(e) => updateSettings({ outreach: { ...outreach, quietHours: { ...(outreach.quietHours || {}), end: e.target.value } } })}
              placeholder="08:00"
            />
          </div>
        </Row>
        <Row label="Stop on Reply">
          <div className="flex items-center gap-3">
            <Switch checked={!!outreach.stopOnReply} onChange={(v) => updateSettings({ outreach: { ...outreach, stopOnReply: v } })} />
            <span className="text-sm">{outreach.stopOnReply ? "Enabled" : "Disabled"}</span>
          </div>
        </Row>
        <Row label="Retry Policy (max attempts / base seconds / factor)">
          <div className="grid grid-cols-3 gap-3">
            <Input
              value={String(outreach.retryPolicy?.maxAttempts ?? 3)}
              onChange={(e) => updateSettings({ outreach: { ...outreach, retryPolicy: { ...(outreach.retryPolicy || {}), maxAttempts: Number(e.target.value.replace(/\D/g, "") || 0) } } })}
              placeholder="3"
            />
            <Input
              value={String(outreach.retryPolicy?.backoff?.baseSeconds ?? 60)}
              onChange={(e) => updateSettings({ outreach: { ...outreach, retryPolicy: { ...(outreach.retryPolicy || {}), backoff: { ...(outreach.retryPolicy?.backoff || {}), baseSeconds: Number(e.target.value.replace(/\D/g, "") || 0) } } } })}
              placeholder="60"
            />
            <Input
              value={String(outreach.retryPolicy?.backoff?.factor ?? 2)}
              onChange={(e) => updateSettings({ outreach: { ...outreach, retryPolicy: { ...(outreach.retryPolicy || {}), backoff: { ...(outreach.retryPolicy?.backoff || {}), factor: Number(e.target.value.replace(/[^\d.]/g, "") || 0) } } } })}
              placeholder="2"
            />
          </div>
        </Row>
      </Section>

      {/* Sequence engine */}
      <Section title="Sequence Engine" description="Defaults for WAIT/EMAIL steps in automated sequences.">
        <Row label="Timezone (IANA)">
          <Input
            value={sequenceEngine.timezone || "America/Chicago"}
            onChange={(e) => updateSettings({ sequenceEngine: { ...sequenceEngine, timezone: e.target.value } })}
            placeholder="America/Chicago"
          />
        </Row>
        <Row label="Enforce Quiet Hours">
          <div className="flex items-center gap-3">
            <Switch
              checked={!!sequenceEngine.enforceQuietHours}
              onChange={(v) => updateSettings({ sequenceEngine: { ...sequenceEngine, enforceQuietHours: v } })}
            />
            <span className="text-sm">{sequenceEngine.enforceQuietHours ? "Enabled" : "Disabled"}</span>
          </div>
        </Row>
        <Row label="Respect Business Days (Mon–Fri)">
          <div className="flex items-center gap-3">
            <Switch
              checked={!!sequenceEngine.respectBusinessDays}
              onChange={(v) => updateSettings({ sequenceEngine: { ...sequenceEngine, respectBusinessDays: v } })}
            />
            <span className="text-sm">{sequenceEngine.respectBusinessDays ? "Enabled" : "Disabled"}</span>
          </div>
        </Row>
        <Row label="Email Defaults (opens / clicks / HTML)">
          <div className="grid grid-cols-3 gap-3">
            <div className="flex items-center gap-2">
              <Switch
                checked={!!sequenceEngine.defaults?.trackOpens}
                onChange={(v) => updateSettings({ sequenceEngine: { ...sequenceEngine, defaults: { ...(sequenceEngine.defaults || {}), trackOpens: v } } })}
              />
              <span className="text-sm">Opens</span>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={!!sequenceEngine.defaults?.trackClicks}
                onChange={(v) => updateSettings({ sequenceEngine: { ...sequenceEngine, defaults: { ...(sequenceEngine.defaults || {}), trackClicks: v } } })}
              />
              <span className="text-sm">Clicks</span>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={!!sequenceEngine.defaults?.useHtml}
                onChange={(v) => updateSettings({ sequenceEngine: { ...sequenceEngine, defaults: { ...(sequenceEngine.defaults || {}), useHtml: v } } })}
              />
              <span className="text-sm">HTML</span>
            </div>
          </div>
        </Row>
      </Section>

      {/* Deliverability */}
      <Section title="Deliverability & Compliance" description="Tracking, suppression, unsubscribe, and physical address for compliance.">
        <Row label="Global Tracking (opens / clicks)">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <Switch checked={!!deliverability.trackOpens} onChange={(v) => updateSettings({ deliverability: { ...deliverability, trackOpens: v } })} />
              <span className="text-sm">Opens</span>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={!!deliverability.trackClicks} onChange={(v) => updateSettings({ deliverability: { ...deliverability, trackClicks: v } })} />
              <span className="text-sm">Clicks</span>
            </div>
          </div>
        </Row>

        <Row label="Suppression" hint="Bounces and complaints are automatically suppressed.">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <Switch
                checked={!!deliverability.suppression?.hardBounce}
                onChange={(v) => updateSettings({ deliverability: { ...deliverability, suppression: { ...(deliverability.suppression || {}), hardBounce: v } } })}
              />
              <span className="text-sm">Hard bounce</span>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={!!deliverability.suppression?.spamComplaint}
                onChange={(v) => updateSettings({ deliverability: { ...deliverability, suppression: { ...(deliverability.suppression || {}), spamComplaint: v } } })}
              />
              <span className="text-sm">Spam complaint</span>
            </div>
          </div>
        </Row>

        <Row label="Manual Suppression List (comma-separated emails)">
          <Textarea
            placeholder="user1@example.com, user2@example.com"
            value={(deliverability.suppression?.manualList || []).join(", ")}
            onChange={(e) => {
              const list = e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              updateSettings({ deliverability: { ...deliverability, suppression: { ...(deliverability.suppression || {}), manualList: list } } });
            }}
          />
        </Row>

        <Row label="List-Unsubscribe Link URL" hint="Public URL for unsubscribe/preferences. Adds List-Unsubscribe header if set.">
          <Input
            value={deliverability.unsubscribe?.linkUrl || ""}
            onChange={(e) => updateSettings({ deliverability: { ...deliverability, unsubscribe: { ...(deliverability.unsubscribe || {}), linkUrl: e.target.value.trim() } } })}
            placeholder="https://yourapp.com/unsubscribe"
          />
        </Row>
        <Row label="Footer Disclosure">
          <Textarea
            value={deliverability.unsubscribe?.footerText || ""}
            onChange={(e) => updateSettings({ deliverability: { ...deliverability, unsubscribe: { ...(deliverability.unsubscribe || {}), footerText: e.target.value } } })}
            placeholder="You are receiving this because…"
          />
        </Row>

        <Row label="Physical Address">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              placeholder="Line 1"
              value={deliverability.physicalAddress?.line1 || ""}
              onChange={(e) => updateSettings({ deliverability: { ...deliverability, physicalAddress: { ...(deliverability.physicalAddress || {}), line1: e.target.value } } })}
            />
            <Input
              placeholder="Line 2"
              value={deliverability.physicalAddress?.line2 || ""}
              onChange={(e) => updateSettings({ deliverability: { ...deliverability, physicalAddress: { ...(deliverability.physicalAddress || {}), line2: e.target.value } } })}
            />
            <Input
              placeholder="City"
              value={deliverability.physicalAddress?.city || ""}
              onChange={(e) => updateSettings({ deliverability: { ...deliverability, physicalAddress: { ...(deliverability.physicalAddress || {}), city: e.target.value } } })}
            />
            <Input
              placeholder="Region/State"
              value={deliverability.physicalAddress?.region || ""}
              onChange={(e) => updateSettings({ deliverability: { ...deliverability, physicalAddress: { ...(deliverability.physicalAddress || {}), region: e.target.value } } })}
            />
            <Input
              placeholder="Postal Code"
              value={deliverability.physicalAddress?.postalCode || ""}
              onChange={(e) => updateSettings({ deliverability: { ...deliverability, physicalAddress: { ...(deliverability.physicalAddress || {}), postalCode: e.target.value } } })}
            />
            <Input
              placeholder="Country"
              value={deliverability.physicalAddress?.country || ""}
              onChange={(e) => updateSettings({ deliverability: { ...deliverability, physicalAddress: { ...(deliverability.physicalAddress || {}), country: e.target.value } } })}
            />
          </div>
        </Row>

        <Row label="Tracking Domain" hint="Provider-specific tracking/click domain (e.g., mg.example.com).">
          <Input
            value={deliverability.trackingDomain || ""}
            onChange={(e) => updateSettings({ deliverability: { ...deliverability, trackingDomain: e.target.value.trim() } })}
            placeholder="mg.example.com"
          />
        </Row>
      </Section>

      {/* Mailer */}
      <Section title="Mailer" description="Choose and configure a sending provider.">
        <Row label="Provider">
          <Select
            value={mailer.provider || "mailgun"}
            onChange={(e) => updateSettings({ mailer: { ...mailer, provider: e.target.value } })}
          >
            <option value="mailgun">Mailgun</option>
            <option value="ses">AWS SES</option>
            <option value="sendgrid">SendGrid</option>
            <option value="smtp">SMTP</option>
          </Select>
        </Row>
        <Row label="From Name">
          <Input
            value={mailer.fromName || ""}
            onChange={(e) => updateSettings({ mailer: { ...mailer, fromName: e.target.value } })}
            placeholder="Investor CRM"
          />
        </Row>
        <Row label="From Email">
          <Input
            value={mailer.fromEmail || ""}
            onChange={(e) => updateSettings({ mailer: { ...mailer, fromEmail: e.target.value } })}
            placeholder="no-reply@example.com"
          />
        </Row>
        <Row label="Sending Domain">
          <Input
            value={mailer.domain || ""}
            onChange={(e) => updateSettings({ mailer: { ...mailer, domain: e.target.value.trim() } })}
            placeholder="mg.example.com"
          />
        </Row>

        {/* Provider-specific fields */}
        {mailer.provider === "mailgun" && (
          <>
            <Row label="Region">
              <Select
                value={mailer.providers?.mailgun?.region || "us"}
                onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), mailgun: { ...(mailer.providers?.mailgun || {}), region: e.target.value } } } })}
              >
                <option value="us">US</option>
                <option value="eu">EU</option>
              </Select>
            </Row>
            <Row label="Base URL">
              <Input
                value={mailer.providers?.mailgun?.baseUrl || "https://api.mailgun.net"}
                onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), mailgun: { ...(mailer.providers?.mailgun || {}), baseUrl: e.target.value } } } })}
              />
            </Row>
            <Row label="API Key">
              <Input
                type="password"
                value={mailer.providers?.mailgun?.apiKey || ""}
                onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), mailgun: { ...(mailer.providers?.mailgun || {}), apiKey: e.target.value } } } })}
              />
            </Row>
          </>
        )}

        {mailer.provider === "ses" && (
          <>
            <Row label="Access Key ID">
              <Input
                value={mailer.providers?.ses?.accessKeyId || ""}
                onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), ses: { ...(mailer.providers?.ses || {}), accessKeyId: e.target.value } } } })}
              />
            </Row>
            <Row label="Secret Access Key">
              <Input
                type="password"
                value={mailer.providers?.ses?.secretAccessKey || ""}
                onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), ses: { ...(mailer.providers?.ses || {}), secretAccessKey: e.target.value } } } })}
              />
            </Row>
            <Row label="Region">
              <Input
                value={mailer.providers?.ses?.region || ""}
                onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), ses: { ...(mailer.providers?.ses || {}), region: e.target.value } } } })}
                placeholder="us-east-1"
              />
            </Row>
          </>
        )}

        {mailer.provider === "sendgrid" && (
          <Row label="API Key">
            <Input
              type="password"
              value={mailer.providers?.sendgrid?.apiKey || ""}
              onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), sendgrid: { ...(mailer.providers?.sendgrid || {}), apiKey: e.target.value } } } })}
            />
          </Row>
        )}

        {mailer.provider === "smtp" && (
          <>
            <Row label="Host">
              <Input
                value={mailer.providers?.smtp?.host || ""}
                onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), smtp: { ...(mailer.providers?.smtp || {}), host: e.target.value } } } })}
              />
            </Row>
            <Row label="Port">
              <Input
                value={String(mailer.providers?.smtp?.port ?? 587)}
                onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), smtp: { ...(mailer.providers?.smtp || {}), port: Number(e.target.value.replace(/\D/g, "") || 0) } } } })}
              />
            </Row>
            <Row label="Secure (TLS)">
              <div className="flex items-center gap-3">
                <Switch
                  checked={!!mailer.providers?.smtp?.secure}
                  onChange={(v) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), smtp: { ...(mailer.providers?.smtp || {}), secure: v } } } })}
                />
                <span className="text-sm">{mailer.providers?.smtp?.secure ? "True" : "False"}</span>
              </div>
            </Row>
            <Row label="Username">
              <Input
                value={mailer.providers?.smtp?.username || ""}
                onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), smtp: { ...(mailer.providers?.smtp || {}), username: e.target.value } } } })}
              />
            </Row>
            <Row label="Password">
              <Input
                type="password"
                value={mailer.providers?.smtp?.password || ""}
                onChange={(e) => updateSettings({ mailer: { ...mailer, providers: { ...(mailer.providers || {}), smtp: { ...(mailer.providers?.smtp || {}), password: e.target.value } } } })}
              />
            </Row>
          </>
        )}
      </Section>

      {/* Templates */}
      <Section
        title="Email Templates"
        description="Manage the library used by manual emails and sequences."
        actions={<button className="btn btn-primary" onClick={createTpl}>New Template</button>}
      >
        <div className="grid gap-3">
          {Object.keys(templates).length ? (
            Object.entries(templates).map(([key, t]) => (
              <div key={key} className="rounded-lg border border-neutral-800 p-3 flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{t.name} <span className="text-xs text-neutral-500">({key})</span></div>
                  <div className="text-xs text-neutral-500">Subject: {t.subject}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="btn btn-ghost text-xs" onClick={() => openTplEditor(key)}>Edit</button>
                  <button className="btn text-xs" onClick={() => deleteTpl(key)}>Delete</button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-sm text-neutral-500">No templates yet.</div>
          )}
        </div>
      </Section>

      {/* Email Rendering defaults */}
      <Section title="Email Rendering" description="Defaults that affect HTML output and Outlook fallbacks.">
        <Row label="Prefer Tables (for layout)">
          <div className="flex items-center gap-3">
            <Switch
              checked={!!settings.emailRendering?.preferTables}
              onChange={(v) => updateSettings({ emailRendering: { ...(settings.emailRendering || {}), preferTables: v } })}
            />
            <span className="text-sm">{settings.emailRendering?.preferTables ? "Enabled" : "Disabled"}</span>
          </div>
        </Row>
        <Row label="Prefer PNG over WebP">
          <div className="flex items-center gap-3">
            <Switch
              checked={!!settings.emailRendering?.preferPngOverWebp}
              onChange={(v) => updateSettings({ emailRendering: { ...(settings.emailRendering || {}), preferPngOverWebp: v } })}
            />
            <span className="text-sm">{settings.emailRendering?.preferPngOverWebp ? "Enabled" : "Disabled"}</span>
          </div>
        </Row>
        <Row label="Outlook Header Height (px)">
          <Input
            value={String(settings.emailRendering?.headerHeightOutlookPx ?? 200)}
            onChange={(e) => updateSettings({ emailRendering: { ...(settings.emailRendering || {}), headerHeightOutlookPx: Number(e.target.value.replace(/\D/g, "") || 0) } })}
          />
        </Row>
      </Section>

      {/* Template modal */}
      {tplModal.open && (
        <div className="fixed inset-0 z-50" onClick={(e) => e.target === e.currentTarget && closeTplEditor()}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-x-0 top-10 bottom-10 mx-auto w-full max-w-5xl bg-neutral-950 border border-neutral-800 rounded-xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-800 flex items-center justify-between">
              <div className="font-semibold">Edit Template: {tplModal.key}</div>
              <button className="btn btn-ghost" onClick={closeTplEditor}>Close</button>
            </div>
            <div className="flex-1 overflow-auto p-5 space-y-4">
              <Row label="Name">
                <Input
                  value={tplModal.draft?.name || ""}
                  onChange={(e) => setTplModal((m) => ({ ...m, draft: { ...m.draft, name: e.target.value } }))}
                />
              </Row>
              <Row label="Subject">
                <Input
                  value={tplModal.draft?.subject || ""}
                  onChange={(e) => setTplModal((m) => ({ ...m, draft: { ...m.draft, subject: e.target.value } }))}
                />
              </Row>
              <Row label="HTML" hint="Use inline styles and table-based layout for best compatibility.">
                <Textarea
                  className="min-h-[360px] font-mono text-sm"
                  value={tplModal.draft?.html || ""}
                  onChange={(e) => setTplModal((m) => ({ ...m, draft: { ...m.draft, html: e.target.value } }))}
                />
              </Row>
              <Row label="Fields (JSON)">
                <Textarea
                  className="font-mono text-xs min-h-[140px]"
                  value={JSON.stringify(tplModal.draft?.fields || [], null, 2)}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value || "[]");
                      setTplModal((m) => ({ ...m, draft: { ...m.draft, fields: parsed } }));
                    } catch {
                      // ignore while typing invalid JSON
                    }
                  }}
                />
              </Row>
              <div className="flex justify-end gap-2 pt-2">
                <button className="btn" onClick={closeTplEditor}>Cancel</button>
                <button className="btn btn-primary" onClick={saveTpl}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}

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
