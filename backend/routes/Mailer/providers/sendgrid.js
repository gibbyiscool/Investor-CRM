// backend/routes/mailer/providers/sendgrid.js
const KEY = process.env.SENDGRID_API_KEY;

export async function send({ to, from, subject, text, html, cc, bcc, replyTo, headers = {}, tags }) {
  if (!KEY) throw new Error("SENDGRID_API_KEY is required (or set MAIL_PROVIDER=mailgun)");

  const payload = {
    personalizations: [{
      to:  (Array.isArray(to)  ? to  : [to]).filter(Boolean).map((e) => ({ email: e })),
      cc:  (Array.isArray(cc)  ? cc  : (cc ? [cc] : [])).map((e) => ({ email: e })),
      bcc: (Array.isArray(bcc) ? bcc : (bcc ? [bcc] : [])).map((e) => ({ email: e })),
    }],
    from: { email: from },
    subject,
    content: [
      ...(text ? [{ type: "text/plain", value: text }] : []),
      ...(html ? [{ type: "text/html",  value: html }] : []),
    ],
    reply_to: replyTo ? { email: replyTo } : undefined,
    headers,
    // categories: Array.isArray(tags) ? tags : (tags ? [tags] : []),
  };

  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`SendGrid send failed (${res.status}): ${body || res.statusText}`);
  }
  return { ok: true };
}
