// backend/routes/mailer/providers/mailgun.js
const BASE = (process.env.MAILGUN_BASE_URL || "https://api.mailgun.net").replace(/\/+$/, "");
const KEY = (process.env.MAILGUN_API_KEY || "").trim();     // <-- trim
const DOMAIN = (process.env.MAILGUN_DOMAIN || "").trim();   // <-- trim
const TEST_MODE = (process.env.MAIL_TEST_MODE || "").toLowerCase() === "true";

export async function send({ to, from, subject, text, html, cc, bcc, replyTo, headers = {}, tags }) {
  if (!KEY) throw new Error("MAILGUN_API_KEY is required");
  if (!DOMAIN) throw new Error("MAILGUN_DOMAIN is required");

  const endpoint = `${BASE}/v3/${DOMAIN}/messages`;

  const toList  = Array.isArray(to)  ? to  : [to].filter(Boolean);
  const ccList  = Array.isArray(cc)  ? cc  : (cc ? [cc] : []);
  const bccList = Array.isArray(bcc) ? bcc : (bcc ? [bcc] : []);
  const tagList = Array.isArray(tags) ? tags : (tags ? [tags] : []);

  const form = new URLSearchParams();
  form.set("from", from);
  for (const r of toList)  form.append("to", r);
  for (const r of ccList)  form.append("cc", r);
  for (const r of bccList) form.append("bcc", r);
  if (subject) form.set("subject", subject);
  if (text)    form.set("text", text);
  if (html)    form.set("html", html);
  if (replyTo) form.set("h:Reply-To", replyTo);
  for (const [k, v] of Object.entries(headers)) form.set(`h:${k}`, String(v));
  for (const t of tagList) form.append("o:tag", t);

  if (TEST_MODE) form.set("o:testmode", "true");

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`api:${KEY}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  if (!res.ok) {
    // capture response body for better diagnostics
    let body = "";
    try { body = await res.text(); } catch {}
    // Mask the key in logs
    const masked = KEY.slice(0, 8) + "…" + KEY.slice(-4);
    console.error("mailgun.debug", {
      status: res.status,
      base: BASE,
      domain: DOMAIN,
      from,
      keyPrefix: masked,
      bodySnippet: body?.slice(0, 300)
    });
    let msg = `Mailgun send failed (${res.status})`;
    try {
      const j = JSON.parse(body);
      if (j?.message) msg += `: ${j.message}`;
    } catch { if (body) msg += `: ${body}`; }
    throw new Error(msg);
  }

  return res.json(); // { id, message }
}
