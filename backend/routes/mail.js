// backend/routes/mail.js
import { sql } from "../db.js";
import { sendEmail } from "./Mailer/index.js";

export default async function mailRoutes(app) {
  const guard = app?.auth ? { preHandler: [app.auth] } : {};

  /**
   * POST /api/mail/send
   * Body:
   *  - to (string, required)
   *  - subject (string, required)
   *  - format: "text" | "html"
   *  - bodyText, bodyHtml
   *  - cc, bcc, replyTo, headers (object), tags (array)
   *  - from (optional override)
   *  - investorId (uuid, optional)
   *  - sequenceId (uuid, optional)
   */
  app.post("/send", guard, async (req, reply) => {
    const {
      to,
      subject = "",
      format = "text",
      bodyText = "",
      bodyHtml = "",
      cc, bcc, replyTo, headers = {}, tags = [],
      from,
      investorId = null,
      sequenceId = null
    } = req.body ?? {};

    if (!to) return reply.code(400).send({ error: "Field 'to' is required" });
    if (!subject) return reply.code(400).send({ error: "Field 'subject' is required" });
    if (format === "html" && !bodyHtml) return reply.code(400).send({ error: "HTML body missing" });
    if (format === "text" && !bodyText) return reply.code(400).send({ error: "Text body missing" });

    // 1) Insert queued row so we have a durable id to correlate
    let outboundId;
    try {
      const ins = await sql/*sql*/`
        INSERT INTO outbound_email (to_email, investor_id, sequence_id, status)
        VALUES (${to}, ${investorId}, ${sequenceId}, 'queued')
        RETURNING id
      `;
      outboundId = ins?.[0]?.id;
    } catch (e) {
      req.log?.error?.({ err: e }, "mail.queue.insert_failed");
      return reply.code(500).send({ error: "Failed to create outbound record" });
    }

    // Always attach our outbound id as a header for traceability
    const mergedHeaders = {
      "X-CRM-Email-ID": String(outboundId),
      ...headers
    };

    // 2) Attempt provider send
    let providerResp = null;
    try {
      providerResp = await sendEmail({
        to, from, subject,
        text: format === "text" ? bodyText : undefined,
        html: format === "html" ? bodyHtml : undefined,
        cc, bcc, replyTo, headers: mergedHeaders, tags
      });

      // Normalize common provider responses
      const provider = providerResp?.provider || "mailgun";
      const messageId =
        providerResp?.messageId ||
        providerResp?.["Message-Id"] ||
        providerResp?.id || // some providers return id only
        null;
      const providerId =
        providerResp?.providerId ||
        providerResp?.id ||
        null;

      // 3a) Mark as sent + save ids
      await sql/*sql*/`
        UPDATE outbound_email
        SET message_id = ${messageId},
            provider_id = ${providerId},
            status = 'sent'
        WHERE id = ${outboundId}
      `;

      // 4a) Write an 'accepted' (or 'sent') event immediately
      await sql/*sql*/`
        INSERT INTO email_event (provider, event_type, message_id, recipient, occurred_at, payload)
        VALUES (${provider}, 'accepted', ${messageId}, ${to}, now(), ${providerResp ?? {}})
      `;

      return reply.code(202).send({
        ok: true,
        id: outboundId,
        messageId,
        providerId,
        provider
      });

    } catch (err) {
      // 3b) Mark as failed
      try {
        await sql/*sql*/`
          UPDATE outbound_email
          SET status = 'failed'
          WHERE id = ${outboundId}
        `;
      } catch (uErr) {
        req.log?.error?.({ err: uErr }, "mail.queue.update_failed");
      }

      // 4b) Write a failure event (no message_id if we never got one)
      try {
        await sql/*sql*/`
          INSERT INTO email_event (provider, event_type, message_id, recipient, occurred_at, payload)
          VALUES ('mailgun', 'failed', NULL, ${to}, now(), ${{
            error: err?.message || "send failed",
            code: err?.code ?? null
          }})
        `;
      } catch (evErr) {
        req.log?.error?.({ err: evErr }, "mail.event.insert_failed");
      }

      app.log?.error?.({ err }, "mail.send.failed");
      return reply.code(502).send({ error: "Provider send failed" });
    }
  });
}
