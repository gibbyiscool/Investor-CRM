// backend/routes/settings.js
import { sql } from "../db.js";

/** ---------- Defaults ---------- **/
function defaultSettings() {
  const nowIso = new Date().toISOString();
  return {
    ui: {
      theme: "dark",                 // "dark" | "light" | "system"
      density: "comfortable"         // "comfortable" | "compact"
    },

    pipeline: {
      stages: [
        { key: "RESEARCH",    label: "Research",    position: 1, active: true },
        { key: "CONTACTED",   label: "Contacted",   position: 2, active: true },
        { key: "INTERESTED",  label: "Interested",  position: 3, active: true },
        { key: "DILIGENCE",   label: "Diligence",   position: 4, active: true },
        { key: "CLOSED_WON",  label: "Closed Won",  position: 5, active: true },
        { key: "CLOSED_LOST", label: "Closed Lost", position: 6, active: true }
      ],
      // Optional: default sorting/filters for pipeline board
      defaults: {
        sortBy: "updated_at",        // "name" | "firm" | "stage" | "updated_at"
        sortDir: "desc",
        hideEmptyTags: false
      }
    },

    branding: {
      // Used by the UI Builder header & manual templates
      headerText: "TechBrew",
      headerTagline: "Transforming the Industry",
      headerGradientStart: "#667eea",
      headerGradientEnd: "#764ba2",
      // Logo (no toggle here; frontend can decide whether to show it)
      logoUrl: "",                   // e.g. https://cdn.example.com/logo.png
      logoAlt: "Company Logo",
      logoWidth: 120                 // px
    },

    outreach: {
      dailySendCap: 150,
      quietHours: { start: "20:00", end: "08:00" },   // local 24h strings
      stopOnReply: true,
      // Additional throttle options for sequences
      perMinuteCap: 30,              // soft throttle for burst control
      maxParallel: 5,                // max concurrent sends per worker/node
      retryPolicy: {
        maxAttempts: 3,
        backoff: { baseSeconds: 60, factor: 2 } // 60s, 120s, 240s …
      }
    },

    sequenceEngine: {
      timezone: "America/Chicago",   // default for WAIT steps
      // Safety nets to prevent “email storms”
      enforceQuietHours: true,
      respectBusinessDays: false,    // can add Mon-Fri logic later
      // Allowed step types (extensible)
      allowedSteps: ["WAIT", "EMAIL"],
      // Envelope defaults for EMAIL steps (can be overridden by step)
      defaults: {
        trackOpens: true,
        trackClicks: true,
        useHtml: true
      }
    },

    deliverability: {
      trackOpens: true,
      trackClicks: true,
      // Global suppression rules
      suppression: { hardBounce: true, spamComplaint: true, manualList: [] },
      // Compliance
      unsubscribe: {
        includeListUnsubscribeHeader: true,
        linkUrl: "",                 // hosted unsubscribe/manage-pref page (public)
        footerText: "You are receiving this because we believe it may be relevant to you."
      },
      physicalAddress: {
        line1: "",
        line2: "",
        city: "",
        region: "",
        postalCode: "",
        country: ""
      },
      // Tracking / link domain (if supported by provider)
      trackingDomain: "",            // e.g. mg.example.com
    },

    // Pluggable mailer; provider-specific creds live under providers.*
    mailer: {
      provider: "mailgun",           // "mailgun" | "ses" | "sendgrid" | "smtp"
      fromName: "Investor CRM",
      fromEmail: "no-reply@example.com",
      // For providers that need a default sending domain
      domain: "",
      webhookSecret: "",
      providers: {
        mailgun: {
          apiKey: "",
          baseUrl: "https://api.mailgun.net",
          region: "us"               // "us" | "eu"
        },
        ses: {
          accessKeyId: "",
          secretAccessKey: "",
          region: ""
        },
        sendgrid: {
          apiKey: ""
        },
        smtp: {
          host: "",
          port: 587,
          secure: false,
          username: "",
          password: ""
        }
      }
    },

    // Email templates registry the frontend can render/edit.
    // Keys are stable. Include your three core ones by default.
    templates: {
      investor_pitch: {
        name: "Investor Pitch",
        subject: "Partnership Opportunity with {{companyName}}",
        html: "", // you can seed with your final table/vml-safe HTML if you want
        fields: [
          { key: "companyName",  label: "Company Name",  type: "text",     default: "Your Company" },
          { key: "tagline",      label: "Tagline",       type: "text",     default: "Transforming the Industry" },
          { key: "investorName", label: "Investor Name", type: "text",     default: "" },
          { key: "message",      label: "Opening Message",type: "textarea", default: "I wanted to reach out because I believe our mission aligns perfectly with your investment thesis." },
          { key: "traction",     label: "Traction",      type: "text",     default: "Growing 150% MoM" },
          { key: "market",       label: "Market Size",   type: "text",     default: "$10B TAM" },
          { key: "team",         label: "Team Background",type: "text",    default: "Ex-Google, Stanford" },
          { key: "round",        label: "Fundraising Round",type: "text",  default: "Raising $2M Seed" },
          { key: "closing",      label: "Closing Message", type: "textarea", default: "I'd love to share more about our vision. Would you be open to a brief call?" },
          { key: "calendarLink", label: "Calendar Link", type: "text",     default: "https://calendly.com/yourlink" },
          { key: "senderName",   label: "Your Name",     type: "text",     default: "Your Name" },
          { key: "senderTitle",  label: "Your Title",    type: "text",     default: "CEO" },
          { key: "contactInfo",  label: "Contact Info",  type: "text",     default: "you@company.com | +1 (555) 123-4567" }
        ],
        version: 1
      },
      follow_up: {
        name: "Follow Up",
        subject: "Following up on {{topic}}",
        html: "",
        fields: [
          { key: "recipientName", label: "Recipient Name", type: "text", default: "" },
          { key: "topic",         label: "Topic",          type: "text", default: "our conversation" },
          { key: "message",       label: "Main Message",   type: "textarea", default: "I wanted to follow up on our recent conversation." },
          { key: "callout",       label: "Highlighted Text", type: "textarea", default: "Just circling back to see if you had a chance to review the materials I sent over." },
          { key: "closing",       label: "Closing",        type: "textarea", default: "Let me know if you have any questions or would like to schedule a call." },
          { key: "senderName",    label: "Your Name",      type: "text", default: "Your Name" }
        ],
        version: 1
      },
      simple: {
        name: "Simple Professional",
        subject: "{{subject}}",
        html: "",
        fields: [
          { key: "subject",       label: "Subject Line",   type: "text",     default: "" },
          { key: "recipientName", label: "Recipient Name", type: "text",     default: "" },
          { key: "message",       label: "Message",        type: "textarea", default: "" },
          { key: "senderName",    label: "Your Name",      type: "text",     default: "Your Name" }
        ],
        version: 1
      }
    },

    // Rendering defaults used by manual send + UI Builder
    emailRendering: {
      preferTables: true,            // ensure email-safe
      preferPngOverWebp: true,
      headerHeightOutlookPx: 200     // VML rect height for logo+name+tagline
    },

    // Arbitrary key/values for advanced toggles
    options: {
      // e.g., "industries": ["FinTech","AI","SaaS"]
    },

    updatedAt: nowIso
  };
}

/** ---------- Storage ---------- **/
async function loadSettings() {
  const rows = await sql/*sql*/`SELECT value FROM app_settings WHERE key = 'app' LIMIT 1;`;
  if (!rows.length) return defaultSettings();
  return rows[0].value;
}

async function saveSettings(nextValue) {
  nextValue.updatedAt = new Date().toISOString();
  await sql/*sql*/`
    INSERT INTO app_settings (key, value)
    VALUES ('app', ${nextValue})
    ON CONFLICT (key) DO UPDATE
      SET value = ${nextValue}, updated_at = now();
  `;
  return nextValue;
}

/** ---------- Helpers ---------- **/
const toSlug = (s) =>
  String(s || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_")
    .replace(/[^A-Z0-9_]/g, "");

function upsertStage(list, stage) {
  const key = toSlug(stage.key || stage.label);
  const existingIdx = list.findIndex((s) => s.key === key);
  const base = {
    key,
    label:
      stage.label ??
      key.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
    position: Number(stage.position ?? list.length + 1),
    active: stage.active ?? true
  };
  if (existingIdx >= 0) list[existingIdx] = { ...list[existingIdx], ...base };
  else list.push(base);
  list.sort((a, b) => (a.position ?? 0) - (b.position ?? 0) || a.label.localeCompare(b.label));
  return list;
}

function removeStage(list, key) {
  const idx = list.findIndex((s) => s.key === key);
  if (idx >= 0) list.splice(idx, 1);
  list.forEach((s, i) => (s.position = i + 1));
  return list;
}

function structuredMerge(target, patch) {
  if (Array.isArray(target) && Array.isArray(patch)) return patch.slice(); // arrays replace
  if (isObj(target) && isObj(patch)) {
    const out = { ...target };
    for (const [k, v] of Object.entries(patch)) {
      out[k] = k in out ? structuredMerge(out[k], v) : v;
    }
    return out;
  }
  return patch;
}
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

/** ---------- Routes ---------- **/
export default async function settingsRoutes(app) {
  const guard = { preHandler: [app.auth] };

  // Full settings
  app.get("/", guard, async () => {
    const settings = await loadSettings();
    return { settings };
  });

  // Shallow/deep merge patch
  app.patch("/", guard, async (req, reply) => {
    const patch = req.body ?? {};
    if (typeof patch !== "object" || Array.isArray(patch)) {
      return reply.code(400).send({ error: "Body must be an object" });
    }
    const current = await loadSettings();
    const next = structuredMerge(current, patch);
    await saveSettings(next);
    return { settings: next };
  });

  /** ----- Pipeline stages CRUD ----- */
  app.get("/stages", guard, async () => {
    const { pipeline } = await loadSettings();
    return {
      items: (pipeline?.stages || []).sort(
        (a, b) => (a.position ?? 0) - (b.position ?? 0)
      )
    };
  });

  app.post("/stages", guard, async (req, reply) => {
    const body = req.body ?? {};
    const labelOrKey = body.label || body.key;
    if (!labelOrKey) return reply.code(400).send({ error: "label or key is required" });
    const settings = await loadSettings();
    const stages =
      settings.pipeline?.stages || (settings.pipeline = { stages: [] }, settings.pipeline.stages);
    upsertStage(stages, body);
    await saveSettings(settings);
    return reply
      .code(201)
      .send({ item: stages.find((s) => s.key === toSlug(labelOrKey)) });
  });

  app.patch("/stages/:key", guard, async (req, reply) => {
    const key = toSlug(req.params.key);
    const body = req.body ?? {};
    const settings = await loadSettings();
    const stages = settings.pipeline?.stages || [];
    const existing = stages.find((s) => s.key === key);
    if (!existing) return reply.code(404).send({ error: "Stage not found" });
    upsertStage(stages, { ...existing, ...body, key });
    await saveSettings(settings);
    return { item: stages.find((s) => s.key === key) };
  });

  app.delete("/stages/:key", guard, async (req, reply) => {
    const key = toSlug(req.params.key);
    const settings = await loadSettings();
    const stages = settings.pipeline?.stages || [];
    if (!stages.some((s) => s.key === key))
      return reply.code(404).send({ error: "Stage not found" });
    removeStage(stages, key);
    await saveSettings(settings);
    return { ok: true };
  });

  /** ----- Options passthrough (kept for compatibility) ----- */
  app.get("/options", guard, async () => {
    const settings = await loadSettings();
    return { options: settings.options || {} };
  });

  app.put("/options/:key", guard, async (req, reply) => {
    const k = String(req.params.key || "").trim();
    if (!k) return reply.code(400).send({ error: "Key is required" });
    const val = req.body;
    const settings = await loadSettings();
    settings.options = settings.options || {};
    settings.options[k] = val;
    await saveSettings(settings);
    return { key: k, value: val };
  });

  app.delete("/options/:key", guard, async (req, reply) => {
    const k = String(req.params.key || "").trim();
    const settings = await loadSettings();
    if (!settings.options || !(k in settings.options)) {
      return reply.code(404).send({ error: "Option not found" });
    }
    delete settings.options[k];
    await saveSettings(settings);
    return { ok: true };
  });

  /** ----- Branding focus endpoints ----- */
  app.get("/branding", guard, async () => {
    const s = await loadSettings();
    return { branding: s.branding || defaultSettings().branding };
  });

  app.patch("/branding", guard, async (req, reply) => {
    const patch = req.body ?? {};
    if (typeof patch !== "object" || Array.isArray(patch)) {
      return reply.code(400).send({ error: "Body must be an object" });
    }
    const s = await loadSettings();
    s.branding = structuredMerge(s.branding || {}, patch);
    await saveSettings(s);
    return { branding: s.branding };
  });

  /** ----- Email templates CRUD ----- */
  app.get("/templates", guard, async () => {
    const s = await loadSettings();
    return { templates: s.templates || {} };
  });

  // Create or replace whole template at key
  app.post("/templates", guard, async (req, reply) => {
    const body = req.body ?? {};
    const key = toSlug(body.key || body.name);
    if (!key) return reply.code(400).send({ error: "key or name is required" });
    if (!body.subject) return reply.code(400).send({ error: "subject is required" });
    if (typeof body.html !== "string")
      return reply.code(400).send({ error: "html is required (string)" });

    const s = await loadSettings();
    s.templates = s.templates || {};
    const existing = s.templates[key] || {};
    s.templates[key] = {
      ...existing,
      name: body.name || existing.name || key,
      subject: body.subject,
      html: body.html,
      fields: Array.isArray(body.fields) ? body.fields : existing.fields || [],
      version: Number(body.version ?? (existing.version || 1))
    };
    await saveSettings(s);
    return reply.code(201).send({ key, template: s.templates[key] });
  });

  // Patch a template
  app.patch("/templates/:key", guard, async (req, reply) => {
    const key = toSlug(req.params.key);
    const patch = req.body ?? {};
    const s = await loadSettings();
    s.templates = s.templates || {};
    if (!s.templates[key]) return reply.code(404).send({ error: "Template not found" });
    s.templates[key] = structuredMerge(s.templates[key], patch);
    await saveSettings(s);
    return { key, template: s.templates[key] };
  });

  app.delete("/templates/:key", guard, async (req, reply) => {
    const key = toSlug(req.params.key);
    const s = await loadSettings();
    s.templates = s.templates || {};
    if (!s.templates[key]) return reply.code(404).send({ error: "Template not found" });
    delete s.templates[key];
    await saveSettings(s);
    return { ok: true };
  });

  /** ----- Mailer info (for frontend provider picker/test UI) ----- */
  app.get("/mailer", guard, async () => {
    const s = await loadSettings();
    return { mailer: s.mailer || defaultSettings().mailer };
  });

  app.patch("/mailer", guard, async (req, reply) => {
    const patch = req.body ?? {};
    if (typeof patch !== "object" || Array.isArray(patch)) {
      return reply.code(400).send({ error: "Body must be an object" });
    }
    const s = await loadSettings();
    s.mailer = structuredMerge(s.mailer || {}, patch);
    await saveSettings(s);
    return { mailer: s.mailer };
  });

  // Returns which providers appear configured (best-effort; does not call the provider)
  app.get("/mailer/capabilities", guard, async () => {
    const { mailer } = await loadSettings();
    const caps = {
      mailgun: !!mailer?.providers?.mailgun?.apiKey,
      ses: !!(mailer?.providers?.ses?.accessKeyId && mailer?.providers?.ses?.secretAccessKey && mailer?.providers?.ses?.region),
      sendgrid: !!mailer?.providers?.sendgrid?.apiKey,
      smtp: !!(mailer?.providers?.smtp?.host && mailer?.providers?.smtp?.username && mailer?.providers?.smtp?.password)
    };
    return { provider: mailer?.provider || "mailgun", capabilities: caps };
  });
}
