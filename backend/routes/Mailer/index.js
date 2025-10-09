// backend/routes/mailer/index.js
import * as mailgun from "./providers/mailgun.js";
import * as sendgrid from "./providers/sendgrid.js";
import * as ses from "./providers/ses.js";

/** Replace {{token}} with values from context. */
export function renderTokens(template, context = {}) {
  if (template == null) return template;
  return String(template).replace(/\{\{\s*([a-zA-Z0-9_\.]+)\s*\}\}/g, (_, key) => {
    const parts = key.split(".");
    let v = context;
    for (const p of parts) v = v?.[p];
    return v ?? "";
  });
}

function getProvider() {
  const p = (process.env.MAIL_PROVIDER || "mailgun").toLowerCase();
  if (p === "mailgun") return mailgun;
  if (p === "sendgrid") return sendgrid;
  if (p === "ses" || p === "aws" || p === "awsses") return ses;
  return mailgun;
}

/**
 * Send an email via selected provider.
 * opts: { to, from?, subject, text?, html?, cc?, bcc?, replyTo?, headers?, tags? }
 */
export async function sendEmail(opts) {
  const provider = getProvider();
  const from = opts.from || process.env.MAIL_FROM;
  if (!from) throw new Error("MAIL_FROM is required");
  return provider.send({ ...opts, from });
}
