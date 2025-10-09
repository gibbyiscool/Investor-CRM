// backend/routes/webhooks.mailgun.js
import crypto from "node:crypto";
import { sql } from "../db.js";

function verifyMailgunSig(apiKey, timestamp, token, signature) {
  const hmac = crypto.createHmac("sha256", apiKey).update(timestamp + token).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(signature));
}

export default async function mailgunWebhooks(app) {
  app.post("/mailgun", { config: { rawBody: true } }, async (req, reply) => {
    const { timestamp, token, signature } = req.body?.signature || {};
    const apiKey = process.env.MAILGUN_API_KEY;
    if (!apiKey || !timestamp || !token || !signature ||
        !verifyMailgunSig(apiKey, timestamp, token, signature)) {
      return reply.code(401).send({ error: "invalid signature" });
    }

    const ev = req.body?.event?.event || req.body?.["event-data"]?.event; // depends on format
    const data = req.body?.["event-data"] || req.body?.event || {};
    const messageId = data?.message?.headers?.["message-id"] || data?.["message-id"] || null;
    const recipient = data?.recipient || data?.envelope?.targets || null;
    const occurredAt = data?.timestamp ? new Date(data.timestamp * 1000) : new Date();

    // Map Mailgun event -> normalized event_type
    const map = {
      accepted: "accepted",
      delivered: "delivered",
      opened: "opened",
      clicked: "clicked",
      complained: "complained",
      unsubscribed: "unsubscribed",
      failed: "failed",
      bounced: "bounced",
      stored: "stored"
    };
    const event_type = map[ev] || ev;

    await sql/*sql*/`
      INSERT INTO email_event (provider, event_type, message_id, recipient, occurred_at, payload)
      VALUES ('mailgun', ${event_type}, ${messageId}, ${recipient}, ${occurredAt}, ${data})
    `;

    return { ok: true };
  });

  // (Optional) Inbound route (Mailgun Routes -> HTTP)
  app.post("/mailgun/inbound", async (req, reply) => {
    // verify signature as above (same scheme)
    const data = req.body; // contains from, subject, body-plain, body-html, References, In-Reply-To, Message-Id, etc.
    const isPositive = false; // run classifier later; for now, false
    await sql/*sql*/`
      INSERT INTO inbound_email (thread_key, in_reply_to, message_id, from_email, to_email, subject, body_text, body_html, received_at, is_positive, raw)
      VALUES (
        ${data["References"] || data["In-Reply-To"] || null},
        ${data["In-Reply-To"] || null},
        ${data["Message-Id"] || null},
        ${data.sender || data.from},
        ${data.recipient || data.to},
        ${data.subject || null},
        ${data["body-plain"] || null},
        ${data["body-html"] || null},
        now(),
        ${isPositive},
        ${data}
      )
    `;
    return { ok: true };
  });
}
