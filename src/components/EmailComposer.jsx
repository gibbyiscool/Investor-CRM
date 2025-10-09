import React from "react";

const EMAIL_TEMPLATES = {
  investor_pitch: {
    name: "Investor Pitch",
    subject: "Partnership Opportunity with {{companyName}}",
    html: `
<!-- FULL-WIDTH BACKGROUND WITH PADDING -->
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#f3f4f6" style="width:100%;background:#f3f4f6;">
  <tr>
    <td align="center" style="padding:24px 16px;">

      <!--[if mso]>
      <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" arcsize="8%" stroke="t" strokecolor="#e5e7eb67" fillcolor="#ffffff" style="width:600px;">
        <v:textbox inset="0,0,0,0">
      <![endif]-->

      <!--[if !mso]><!-- -->
      <div style="max-width:600px;border:.1px solid #e5e7eb;border-radius:12px;overflow:hidden;background:#ffffff;">
      <!--<![endif]-->

        <!-- HEADER (gradient + VML) -->
        <!--[if gte mso 9]>
          <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;height:160px;">
            <v:fill type="gradient" angle="135" color="#667eea" color2="#764ba2" />
            <v:textbox inset="0,0,0,0">
              <div>
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;">
                  <tr>
                    <td align="center" valign="middle" style="padding:40px 20px;">
                      {{#ifLogo}}
                      <img src="{{logoUrl}}" width="100" alt="{{companyName}} Logo" style="display:block;margin:0 auto 12px;border:0;outline:none;text-decoration:none;" />
                      {{/ifLogo}}
                      <h1 style="mso-line-height-rule:exactly;margin:0;font-family:Segoe UI,Arial,sans-serif;font-size:28px;color:#ffffff;">{{companyName}}</h1>
                      <p style="mso-line-height-rule:exactly;margin:10px 0 0;font-family:Segoe UI,Arial,sans-serif;font-size:15px;color:#f2f2f2;">{{tagline}}</p>
                    </td>
                  </tr>
                </table>
              </div>
            </v:textbox>
          </v:rect>
        <![endif]-->

        <!--[if !mso]><!-->
        <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;background:#764ba2;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);">
          <tr>
            <td align="center" style="padding:40px 20px;">
              {{#ifLogo}}
              <img src="{{logoUrl}}" width="50" alt="{{companyName}} Logo" style="display:block;margin:0 auto 12px;border:0;outline:none;text-decoration:none;" />
              {{/ifLogo}}
              <h1 style="margin:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:28px;color:#ffffff;">{{companyName}}</h1>
              <p style="margin:10px 0 0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:15px;color:rgba(255,255,255,0.9);">{{tagline}}</p>
            </td>
          </tr>
        </table>
        <!--<![endif]-->

        <!-- BODY -->
        <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;background:#ffffff;">
          <tr>
            <td style="padding:40px 40px 10px 40px;">
              <p style="margin:0 0 16px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;color:#1a1a1a;">Hi {{investorName}},</p>
              <p style="margin:0 0 24px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;line-height:1.6;color:#333333;">{{message}}</p>
            </td>
          </tr>

          <tr>
            <td style="padding:0 40px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f8f9fa" style="border-collapse:collapse;">
                <tr>
                  <td width="6" bgcolor="#667eea" style="width:6px;background:#667eea;">&nbsp;</td>
                  <td style="padding:20px 24px;">
                    <h2 style="margin:0 0 12px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:18px;color:#1a1a1a;">Key Highlights</h2>
                    <ul style="margin:0;padding:0 0 0 20px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:15px;color:#333333;line-height:1.5;">
                      <li style="margin-bottom:8px;"><strong>Traction:</strong> {{traction}}</li>
                      <li style="margin-bottom:8px;"><strong>Market:</strong> {{market}}</li>
                      <li style="margin-bottom:8px;"><strong>Team:</strong> {{team}}</li>
                      <li><strong>Round:</strong> {{round}}</li>
                    </ul>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:10px 40px 0 40px;">
              <p style="margin:20px 0 24px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;line-height:1.6;color:#333333;">{{closing}}</p>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding:0 40px 10px 40px;">
              <!--[if mso]>
              <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="{{calendarLink}}" style="height:44px;v-text-anchor:middle;width:240px;" arcsize="8%" stroke="f" fillcolor="#6b73e0">
                <w:anchorlock/>
                <center style="color:#ffffff;font-family:Segoe UI,Arial,sans-serif;font-size:16px;font-weight:600;">Schedule a Call</center>
              </v:roundrect>
              <![endif]-->
              <!--[if !mso]><!-- -->
              <a href="{{calendarLink}}" style="display:inline-block;padding:12px 24px;background:#6b73e0;text-decoration:none;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;font-weight:600;color:#ffffff;border-radius:6px;">Schedule a Call</a>
              <!--<![endif]-->
            </td>
          </tr>

          <tr>
            <td style="padding:10px 40px 32px 40px;">
              <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;color:#333333;">
                Best regards,<br>
                <strong>{{senderName}}</strong><br>
                <span style="font-size:14px;color:#666666;">{{senderTitle}}</span>
              </p>
            </td>
          </tr>
        </table>

        <!-- FOOTER INSIDE CARD -->
        <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#fafafa" style="width:100%;border-top:.1px solid #e5e5e5;">
          <tr>
            <td align="center" style="padding:16px 20px;">
              <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:13px;color:#999999;">{{contactInfo}}</p>
            </td>
          </tr>
        </table>

      <!--[if !mso]><!-- -->
      </div>
      <!--<![endif]-->

      <!--[if mso]>
        </v:textbox>
      </v:roundrect>
      <![endif]-->

    </td>
  </tr>
</table>
    `,
    fields: [
      { key: "companyName", label: "Company Name", type: "text", default: "TechBrew" },
      { key: "tagline", label: "Tagline", type: "text", default: "Innovation Starts with a Sip" },
      { key: "investorName", label: "Investor Name", type: "text", default: "" },
      { key: "message", label: "Opening Message", type: "textarea", default: "I wanted to reach out because I believe our mission aligns perfectly with your investment thesis." },
      { key: "traction", label: "Traction", type: "text", default: "Growing 150% MoM" },
      { key: "market", label: "Market Size", type: "text", default: "$10B TAM" },
      { key: "team", label: "Team Background", type: "text", default: "Ex-Google, Stanford" },
      { key: "round", label: "Fundraising Round", type: "text", default: "Raising $2M Seed" },
      { key: "closing", label: "Closing Message", type: "textarea", default: "I'd love to share more about our vision. Would you be open to a brief call?" },
      { key: "calendarLink", label: "Calendar Link", type: "text", default: "https://calendly.com/yourlink" },
      { key: "senderName", label: "Your Name", type: "text", default: "Gibson Marshall" },
      { key: "senderTitle", label: "Your Title", type: "text", default: "Founder" },
      { key: "contactInfo", label: "Contact Info", type: "text", default: "gmarshall@techbrewlab.com | +1 (270) 703-5234" }
    ]
  },

  follow_up: {
    name: "Follow Up",
    subject: "Following up on {{topic}}",
    html: `
<table role="presentation" width="600" border="0" cellpadding="0" cellspacing="0" style="width:600px;background:#ffffff;border-collapse:collapse;">
  <tr>
    <td style="padding:40px 40px 0 40px;">
      <p style="margin:0 0 16px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;color:#1a1a1a;">Hi {{recipientName}},</p>
      <p style="margin:0 0 24px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;line-height:1.6;color:#333333;">{{message}}</p>
    </td>
  </tr>
  <tr>
    <td style="padding:0 40px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;background:#f0f4ff;">
        <tr>
          <td width="6" bgcolor="#667eea" style="width:6px;background:#667eea;">&nbsp;</td>
          <td style="padding:20px 24px;">
            <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:15px;line-height:1.6;color:#333333;">{{callout}}</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <tr>
    <td style="padding:24px 40px 30px 40px;">
      <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;line-height:1.6;color:#333333;">{{closing}}</p>
    </td>
  </tr>
  <tr>
    <td style="padding:0 40px 40px 40px;">
      <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;color:#333333;">Best,<br><strong>{{senderName}}</strong></p>
    </td>
  </tr>
</table>
    `,
    fields: [
      { key: "recipientName", label: "Recipient Name", type: "text", default: "" },
      { key: "topic", label: "Topic", type: "text", default: "our conversation" },
      { key: "message", label: "Main Message", type: "textarea", default: "I wanted to follow up on our recent conversation." },
      { key: "callout", label: "Highlighted Text", type: "textarea", default: "Just circling back to see if you had a chance to review the materials I sent over." },
      { key: "closing", label: "Closing", type: "textarea", default: "Let me know if you have any questions or would like to schedule a call." },
      { key: "senderName", label: "Your Name", type: "text", default: "Gibson Marshall" }
    ]
  },

  simple: {
    name: "Simple Professional",
    subject: "{{subject}}",
    html: `
<table role="presentation" width="600" border="0" cellpadding="0" cellspacing="0" style="width:600px;background:#ffffff;border-collapse:collapse;">
  <tr>
    <td style="padding:40px 40px 0 40px;">
      <p style="margin:0 0 16px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;color:#1a1a1a;">Hi {{recipientName}},</p>
      <div style="margin:0 0 24px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;line-height:1.6;color:#333333;white-space:pre-wrap;">{{message}}</div>
    </td>
  </tr>
  <tr>
    <td style="padding:0 40px 40px 40px;">
      <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:16px;color:#333333;">Best regards,<br><strong>{{senderName}}</strong></p>
    </td>
  </tr>
</table>
    `,
    fields: [
      { key: "subject", label: "Subject Line", type: "text", default: "" },
      { key: "recipientName", label: "Recipient Name", type: "text", default: "" },
      { key: "message", label: "Message", type: "textarea", default: "" },
      { key: "senderName", label: "Your Name", type: "text", default: "Gibson Marshall" }
    ]
  }
};

// --- tiny templater ---
function renderTemplate(template, values) {
  // Support a simple {{#ifLogo}}...{{/ifLogo}} block if logoUrl is truthy
  if (values.logoUrl) {
    template = template.replace(/{{#ifLogo}}/g, "").replace(/{{\/ifLogo}}/g, "");
  } else {
    template = template.replace(/{{#ifLogo}}[\s\S]*?{{\/ifLogo}}/g, "");
  }
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    values[key] !== undefined ? String(values[key]) : `{{${key}}}`
  );
}

export function EmailComposer({ open, onClose, to, defaultName, http }) {
  const [mode, setMode] = React.useState("template");
  const [selectedTemplate, setSelectedTemplate] = React.useState("simple");
  const [templateValues, setTemplateValues] = React.useState({});
  const [subject, setSubject] = React.useState("");
  const [bodyHtml, setBodyHtml] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState("");
  const [previewMode, setPreviewMode] = React.useState(false);

  // settings
  const [settings, setSettings] = React.useState(null);
  const branding = settings?.branding || {};
  const mailer = settings?.mailer || {};

  // UI Builder state (seed from branding)
  const [uiBuilder, setUiBuilder] = React.useState({
    headerColor: "#667eea",
    headerText: "TechBrew",
    bodyHtml: "<p>Write your custom HTML here...</p>",
    showFooter: true,
    footerText: "gmarshall@techbrewlab.com | +1 (270) 703-5234"
  });

  // Load settings when the composer opens
  React.useEffect(() => {
    if (!open) return;
    let alive = true;
    (async () => {
      try {
        const { data } = await http.get("/settings"); // your http likely prefixes /api
        const st = data?.settings ?? data ?? null;
        if (!alive || !st) return;
        setSettings(st);

        // Seed UI builder from branding (without overwriting user edits once set)
        setUiBuilder((prev) => ({
          ...prev,
          headerColor: st?.branding?.colors?.headerStart || prev.headerColor,
          headerText: st?.branding?.companyName || prev.headerText,
          footerText: st?.branding?.footerContact || prev.footerText
        }));
      } catch (e) {
        // non-fatal for composer; user can still type
        console.error("settings.load.failed", e);
      }
    })();
    return () => { alive = false; };
  }, [open, http]);

  // Initialize template values when template changes or modal opens (merge branding defaults)
  React.useEffect(() => {
    if (!open) return;
    const template = EMAIL_TEMPLATES[selectedTemplate];
    const initialValues = {};

    template.fields.forEach((field) => {
      const base = (field.key === "recipientName" || field.key === "investorName")
        ? (defaultName || field.default)
        : field.default;
      initialValues[field.key] = base;
    });

    // apply branding defaults if present
    initialValues.companyName = branding.companyName || initialValues.companyName;
    initialValues.tagline = branding.tagline || initialValues.tagline;
    initialValues.senderName =
      branding.senderName || mailer.fromName || initialValues.senderName;
    initialValues.senderTitle = branding.senderTitle || initialValues.senderTitle;
    initialValues.contactInfo = branding.footerContact || initialValues.contactInfo;

    // non-editable tokens we still want available in templates
    initialValues.logoUrl = branding.logoUrl || "";
    initialValues.ifLogo = Boolean(branding.logoUrl); // handled by simple block

    setTemplateValues(initialValues);
    setSubject(renderTemplate(template.subject, initialValues));
    setError("");
    setSending(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selectedTemplate, defaultName, branding.companyName, branding.tagline, branding.logoUrl, branding.footerContact, branding.senderName, branding.senderTitle, mailer.fromName]);

  // Update subject when template values change (template mode only)
  React.useEffect(() => {
    if (mode !== "template") return;
    const template = EMAIL_TEMPLATES[selectedTemplate];
    setSubject(renderTemplate(template.subject, templateValues));
  }, [templateValues, selectedTemplate, mode]);

  if (!open) return null;

  const currentTemplate = EMAIL_TEMPLATES[selectedTemplate];

  async function send() {
    setSending(true);
    setError("");
    try {
      let finalHtml = "";
      let finalSubject = subject;

      if (mode === "template") {
        // ensure branding tokens are present at render-time too
        const tokens = {
          ...templateValues,
          companyName: branding.companyName || templateValues.companyName,
          tagline: branding.tagline || templateValues.tagline,
          contactInfo: branding.footerContact || templateValues.contactInfo,
          senderName: branding.senderName || mailer.fromName || templateValues.senderName,
          senderTitle: branding.senderTitle || templateValues.senderTitle,
          logoUrl: branding.logoUrl || templateValues.logoUrl,
          ifLogo: Boolean(branding.logoUrl || templateValues.logoUrl)
        };
        finalHtml = renderTemplate(currentTemplate.html, tokens);
        finalSubject = renderTemplate(currentTemplate.subject, tokens);
      } else if (mode === "ui") {
        finalHtml = buildUITemplate(uiBuilder);
      } else {
        finalHtml = bodyHtml;
      }

      // Build optional "from" override from settings.mailer
      let fromOverride;
      if (mailer?.fromEmail) {
        const name = (mailer.fromName || branding.companyName || "").trim();
        fromOverride = name ? `${name} <${mailer.fromEmail}>` : mailer.fromEmail;
      }

      await http.post("/mail/send", {
        to,
        subject: finalSubject,
        format: "html",
        bodyHtml: finalHtml,
        ...(fromOverride ? { from: fromOverride } : {})
      });

      onClose(true);
    } catch (e) {
      setError(e?.response?.data?.error || "Failed to send");
    } finally {
      setSending(false);
    }
  }

  function buildUITemplate(config) {
  const start = config.headerColor || "#667eea";
  const end   = config.headerColorEnd || "#764ba2";
  const company = config.headerText || "";
  const tagline = config.tagline || "";
  const hasLogo = Boolean(config.logoUrl);

  return `
<!-- FULL-WIDTH BACKGROUND WITH PADDING -->
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#f3f4f6" style="width:100%;background:#f3f4f6;">
  <tr>
    <td align="center" style="padding:24px 16px;">

      <!--[if mso]>
      <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" arcsize="8%" stroke="t" strokecolor="#e5e7eb67" fillcolor="#ffffff" style="width:600px;">
        <v:textbox inset="0,0,0,0">
      <![endif]-->

      <!--[if !mso]><!-- -->
      <div style="max-width:600px;border:.1px solid #e5e7eb;border-radius:12px;overflow:hidden;background:#ffffff;">
      <!--<![endif]-->

        <!-- HEADER (gradient + VML) -->
        <!--[if gte mso 9]>
          <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;height:160px;">
            <v:fill type="gradient" angle="135" color="${start}" color2="${end}" />
            <v:textbox inset="0,0,0,0">
              <div>
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;">
                  <tr>
                    <td align="center" valign="middle" style="padding:40px 20px;">
                      ${hasLogo ? `
                        <img src="${config.logoUrl}" width="100" alt="${company} Logo"
                             style="display:block;margin:0 auto 12px;border:0;outline:none;text-decoration:none;" />
                      ` : ``}
                      <h1 style="mso-line-height-rule:exactly;margin:0;font-family:Segoe UI,Arial,sans-serif;font-size:28px;color:#ffffff;">${company}</h1>
                      ${tagline ? `<p style="mso-line-height-rule:exactly;margin:10px 0 0;font-family:Segoe UI,Arial,sans-serif;font-size:15px;color:#f2f2f2;">${tagline}</p>` : ``}
                    </td>
                  </tr>
                </table>
              </div>
            </v:textbox>
          </v:rect>
        <![endif]-->

        <!--[if !mso]><!-->
        <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"
               style="width:100%;background:${end};background:linear-gradient(135deg, ${start} 0%, ${end} 100%);">
          <tr>
            <td align="center" style="padding:40px 20px;">
              ${hasLogo ? `
                <img src="${config.logoUrl}" width="50" alt="${company} Logo"
                     style="display:block;margin:0 auto 12px;border:0;outline:none;text-decoration:none;" />
              ` : ``}
              <h1 style="margin:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:28px;color:#ffffff;">${company}</h1>
              ${tagline ? `<p style="margin:10px 0 0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:15px;color:rgba(255,255,255,0.9);">${tagline}</p>` : ``}
            </td>
          </tr>
        </table>
        <!--<![endif]-->

        <!-- BODY -->
        <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;background:#ffffff;">
          <tr>
            <td style="padding:40px;">
              ${config.bodyHtml || ""}
            </td>
          </tr>
        </table>

        ${config.showFooter ? `
        <!-- FOOTER INSIDE CARD -->
        <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#fafafa" style="width:100%;border-top:.1px solid #e5e5e5;">
          <tr>
            <td align="center" style="padding:16px 20px;">
              <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;font-size:13px;color:#999999;">
                ${config.footerText || ""}
              </p>
            </td>
          </tr>
        </table>
        ` : ``}

      <!--[if !mso]><!-- -->
      </div>
      <!--<![endif]-->

      <!--[if mso]>
        </v:textbox>
      </v:roundrect>
      <![endif]-->

    </td>
  </tr>
</table>
  `;
}


  function getPreviewHTML() {
    if (mode === "template") {
      // render with branding tokens for accurate preview
      const tokens = {
        ...templateValues,
        companyName: branding.companyName || templateValues.companyName,
        tagline: branding.tagline || templateValues.tagline,
        contactInfo: branding.footerContact || templateValues.contactInfo,
        senderName: branding.senderName || mailer.fromName || templateValues.senderName,
        senderTitle: branding.senderTitle || templateValues.senderTitle,
        logoUrl: branding.logoUrl || templateValues.logoUrl,
        ifLogo: Boolean(branding.logoUrl || templateValues.logoUrl)
      };
      return renderTemplate(currentTemplate.html, tokens);
    } else if (mode === "ui") {
      return buildUITemplate(uiBuilder);
    } else {
      return bodyHtml;
    }
  }

  function updateTemplateValue(key, value) {
    setTemplateValues((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="fixed inset-0 z-50" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/60" />
      <div className="absolute inset-x-0 top-10 bottom-10 mx-auto w-full max-w-5xl bg-neutral-950 border border-neutral-800 rounded-xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="font-semibold">Compose Email</div>
          <button className="btn btn-ghost" onClick={() => onClose()}>Close</button>
        </div>

        {/* Mode Selector */}
        <div className="px-5 py-3 border-b border-neutral-800 flex gap-2">
          <button className={`px-4 py-2 rounded text-sm transition-colors ${mode === "template" ? "bg-indigo-600 text-white" : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"}`} onClick={() => setMode("template")}>📋 Template</button>
          <button className={`px-4 py-2 rounded text-sm transition-colors ${mode === "ui" ? "bg-indigo-600 text-white" : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"}`} onClick={() => setMode("ui")}>🎨 UI Builder</button>
          <button className={`px-4 py-2 rounded text-sm transition-colors ${mode === "custom" ? "bg-indigo-600 text-white" : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"}`} onClick={() => setMode("custom")}>💻 Custom HTML</button>
          <button className={`ml-auto px-4 py-2 rounded text-sm transition-colors ${previewMode ? "bg-green-600 text-white" : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"}`} onClick={() => setPreviewMode(!previewMode)}>{previewMode ? "👁️ Hide Preview" : "👁️ Show Preview"}</button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Editor Side */}
          <div className={`${previewMode ? "w-1/2" : "flex-1"} overflow-auto p-5 space-y-4 border-r border-neutral-800`}>
            <div className="text-xs text-neutral-400">
              To: <span className="text-neutral-200">{to || "(no email)"}</span>
            </div>

            {/* TEMPLATE MODE */}
            {mode === "template" && (
              <>
                <div>
                  <label className="block text-sm mb-2 font-medium">Select Template</label>
                  <select className="input w-full" value={selectedTemplate} onChange={(e) => setSelectedTemplate(e.target.value)}>
                    {Object.entries(EMAIL_TEMPLATES).map(([key, template]) => (
                      <option key={key} value={key}>{template.name}</option>
                    ))}
                  </select>
                </div>

                <div className="border-t border-neutral-800 pt-4">
                  <div className="text-sm font-medium mb-3 text-neutral-300">Fill in Template Fields</div>
                  <div className="space-y-3">
                    {EMAIL_TEMPLATES[selectedTemplate].fields.map((field) => (
                      <div key={field.key}>
                        <label className="block text-xs text-neutral-400 mb-1.5">{field.label}</label>
                        {field.type === "textarea" ? (
                          <textarea className="input min-h-[100px] w-full" value={templateValues[field.key] || ""} onChange={(e) => updateTemplateValue(field.key, e.target.value)} placeholder={field.default} />
                        ) : (
                          <input className="input w-full" type="text" value={templateValues[field.key] || ""} onChange={(e) => updateTemplateValue(field.key, e.target.value)} placeholder={field.default} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-neutral-800 pt-4">
                  <label className="block text-sm mb-2 font-medium">Subject Line (auto-generated)</label>
                  <input className="input w-full bg-neutral-900" value={subject} onChange={(e) => setSubject(e.target.value)} />
                  <p className="text-xs text-neutral-500 mt-1">You can edit this if needed</p>
                </div>
              </>
            )}

            {/* UI BUILDER MODE */}
            {mode === "ui" && (
              <>
                <div>
                  <label className="block text-sm mb-2 font-medium">Subject</label>
                  <input className="input w-full" value={subject} onChange={(e) => setSubject(e.target.value)} />
                </div>

                <div className="border-t border-neutral-800 pt-4">
                  <div className="text-sm font-medium mb-3 text-neutral-300">Header Settings</div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-neutral-400 mb-1.5">Header Color</label>
                      <div className="flex gap-2">
                        <input type="color" value={uiBuilder.headerColor} onChange={(e) => setUiBuilder({ ...uiBuilder, headerColor: e.target.value })} className="h-10 w-20 rounded border border-neutral-700" />
                        <input className="input flex-1" value={uiBuilder.headerColor} onChange={(e) => setUiBuilder({ ...uiBuilder, headerColor: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-neutral-400 mb-1.5">Header Text</label>
                      <input className="input w-full" value={uiBuilder.headerText} onChange={(e) => setUiBuilder({ ...uiBuilder, headerText: e.target.value })} />
                    </div>
                  </div>
                </div>

                <div className="border-t border-neutral-800 pt-4">
                  <div className="text-sm font-medium mb-2 text-neutral-300">Body HTML</div>
                  <p className="text-xs text-neutral-500 mb-3">Write your custom HTML here. The header and footer are handled automatically.</p>
                  <textarea className="input font-mono min-h-[300px] text-sm" value={uiBuilder.bodyHtml} onChange={(e) => setUiBuilder({ ...uiBuilder, bodyHtml: e.target.value })} placeholder="<p>Your custom HTML content...</p>" />
                </div>

                <div className="border-t border-neutral-800 pt-4">
                  <div className="text-sm font-medium mb-3 text-neutral-300">Footer Settings</div>
                  <div className="space-y-3">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={uiBuilder.showFooter} onChange={(e) => setUiBuilder({ ...uiBuilder, showFooter: e.target.checked })} className="w-4 h-4" />
                      <span className="text-sm">Show Footer</span>
                    </label>

                    {uiBuilder.showFooter && (
                      <div>
                        <label className="block text-xs text-neutral-400 mb-1.5">Footer Text</label>
                        <input className="input w-full" value={uiBuilder.footerText} onChange={(e) => setUiBuilder({ ...uiBuilder, footerText: e.target.value })} placeholder="Contact info, links, etc." />
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* CUSTOM HTML MODE */}
            {mode === "custom" && (
              <>
                <div>
                  <label className="block text-sm mb-2 font-medium">Subject</label>
                  <input className="input w-full" value={subject} onChange={(e) => setSubject(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm mb-2 font-medium">Complete HTML</label>
                  <p className="text-xs text-neutral-500 mb-2">Write or paste your complete email HTML. Use inline styles for best compatibility.</p>
                  <textarea className="input font-mono min-h-[500px] text-sm" value={bodyHtml} onChange={(e) => setBodyHtml(e.target.value)} placeholder="<div style='...'>Your complete HTML here...</div>" />
                </div>
              </>
            )}

            {error && (
              <div className="text-sm text-red-400 bg-red-950/30 border border-red-800/50 rounded px-3 py-2">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4 border-t border-neutral-800">
              <button className="btn btn-primary" disabled={sending || !subject || !to} onClick={send}>
                {sending ? "Sending…" : "Send Email"}
              </button>
            </div>
          </div>

          {/* Preview Side */}
          {previewMode && (
            <div className="w-1/2 overflow-auto p-5 bg-neutral-900">
              <div className="text-sm font-medium mb-3 text-neutral-300">Live Preview</div>
              <div className="bg-white rounded-lg overflow-hidden shadow-lg">
                <iframe srcDoc={getPreviewHTML()} className="w-full h-[700px] border-0" title="Email Preview" sandbox="allow-same-origin" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
