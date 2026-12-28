const DEFAULT_EMAIL = "info@jsomtech.com";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

async function resolveAdminContactSettings() {
  const supabaseUrl = (process.env.PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const supabaseKey = (process.env.PUBLIC_SUPABASE_ANON_KEY || "").trim();

  if (
    supabaseUrl &&
    supabaseKey &&
    !supabaseUrl.includes("your-project-id") &&
    !supabaseKey.includes("your-supabase-anon-key")
  ) {
    try {
      const res = await fetch(
        `${supabaseUrl}/rest/v1/site_settings?id=eq.1&select=contact_email,brand_name`,
        {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
        }
      );
      if (res.ok) {
        const rows = await res.json();
        const row = Array.isArray(rows) ? rows[0] : null;
        const dbEmail = String(row?.contact_email || "").trim();
        const brandName = String(row?.brand_name || "Jsomtech").trim() || "Jsomtech";
        if (isValidEmail(dbEmail)) {
          return { recipient: dbEmail, brandName };
        }
        return {
          recipient: (process.env.CONTACT_EMAIL || DEFAULT_EMAIL).trim(),
          brandName,
        };
      }
    } catch {
      // Fall back to default contact email below
    }
  }

  const envFallback = (process.env.CONTACT_EMAIL || "").trim();
  return {
    recipient: isValidEmail(envFallback) ? envFallback : DEFAULT_EMAIL,
    brandName: "Jsomtech",
  };
}

function buildEmailContent({ brandName, name, email, message, source, isTest }) {
  const cleanName = String(name || "").trim() || "Website Visitor";
  const cleanEmail = String(email || "").trim();
  const cleanSource = String(source || "website").trim();
  const cleanMessage =
    String(message || "").trim() ||
    (cleanSource === "hero_form"
      ? "Visitor submitted their email via the Hero Get Started form."
      : "No additional message provided.");

  const subject = isTest
    ? `[${brandName}] Test Email Delivery Verification`
    : `[${brandName}] New Visitor Inquiry from ${cleanName}`;

  const text = [
    `${brandName} — ${isTest ? "Test Email Verification" : "New Website Inquiry"}`,
    "--------------------------------------------------",
    `From: ${cleanName} <${cleanEmail}>`,
    `Source: ${cleanSource}`,
    `Submitted: ${new Date().toUTCString()}`,
    "",
    "Message:",
    cleanMessage,
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; background: #ffffff;">
      <div style="background: linear-gradient(135deg, #130c2d, #6027ff); padding: 24px 28px; color: #ffffff;">
        <h2 style="margin: 0; font-size: 20px; font-weight: 700;">${escapeHtml(brandName)} — ${
    isTest ? "Email Delivery Test" : "New Visitor Message"
  }</h2>
        <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.85;">Direct inquiry from your website (${escapeHtml(
          cleanSource
        )})</p>
      </div>
      <div style="padding: 24px 28px; color: #111827; font-size: 14px; line-height: 1.6;">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px;">
          <tr>
            <td style="padding: 8px 0; color: #6b7280; width: 110px; font-weight: 600;">Visitor Name:</td>
            <td style="padding: 8px 0; color: #111827; font-weight: 600;">${escapeHtml(cleanName)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">Visitor Email:</td>
            <td style="padding: 8px 0;"><a href="mailto:${escapeHtml(cleanEmail)}" style="color: #6027ff; text-decoration: none; font-weight: 600;">${escapeHtml(
    cleanEmail
  )}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">Form Source:</td>
            <td style="padding: 8px 0; color: #374151;">${escapeHtml(cleanSource)}</td>
          </tr>
        </table>
        <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px;">
          <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin-bottom: 8px;">Message</div>
          <div style="white-space: pre-wrap; color: #111827;">${escapeHtml(cleanMessage)}</div>
        </div>
        <p style="margin: 20px 0 0; font-size: 12px; color: #6b7280;">
          Tip: Click <strong>Reply</strong> in your email client to respond directly to ${escapeHtml(cleanEmail)}.
        </p>
      </div>
    </div>
  `;

  return { subject, text, html };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

  // Anti-spam honeypot check
  if (body._honey) {
    return res.status(200).json({ ok: true, skipped: true });
  }

  const visitorEmail = String(body.email || "").trim();
  if (!isValidEmail(visitorEmail)) {
    return res.status(400).json({ ok: false, error: "Please enter a valid email address." });
  }

  const { recipient, brandName } = await resolveAdminContactSettings();

  const { subject, text, html } = buildEmailContent({
    brandName,
    name: body.name,
    email: visitorEmail,
    message: body.message,
    source: body.source,
    isTest: Boolean(body.isTest),
  });

  // Provider 1: SMTP (cPanel / Webmail / Google Workspace / Zoho / Custom domain SMTP)
  const smtpHost = (process.env.SMTP_HOST || "").trim();
  const smtpUser = (process.env.SMTP_USER || "").trim();
  const smtpPass = process.env.SMTP_PASS || "";
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const nodemailerMod = await import("nodemailer");
      const nodemailer = nodemailerMod.default || nodemailerMod;
      const port = Number(process.env.SMTP_PORT || 465);
      const secure =
        process.env.SMTP_SECURE !== undefined
          ? String(process.env.SMTP_SECURE).toLowerCase() === "true"
          : port === 465;

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure,
        auth: { user: smtpUser, pass: smtpPass },
      });

      const fromAddr = (process.env.SMTP_FROM || `${brandName} Website <${smtpUser}>`).trim();
      await transporter.sendMail({
        from: fromAddr,
        to: recipient,
        replyTo: visitorEmail,
        subject,
        text,
        html,
      });

      return res.status(200).json({ ok: true, provider: "smtp", recipient });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        configured: true,
        error: err instanceof Error ? err.message : "SMTP email delivery failed.",
      });
    }
  }

  // Provider 2: Resend HTTP API
  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  if (resendKey) {
    try {
      const fromAddr = (
        process.env.RESEND_FROM_EMAIL || `${brandName} Website <onboarding@resend.dev>`
      ).trim();

      const rRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [recipient],
          reply_to: visitorEmail,
          subject,
          text,
          html,
        }),
      });

      if (!rRes.ok) {
        const errTxt = await rRes.text().catch(() => rRes.statusText);
        return res.status(500).json({
          ok: false,
          configured: true,
          error: `Resend error: ${errTxt}`,
        });
      }

      return res.status(200).json({ ok: true, provider: "resend", recipient });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        configured: true,
        error: err instanceof Error ? err.message : "Resend delivery failed.",
      });
    }
  }

  // Signal browser client to use zero-config FormSubmit AJAX directly to `recipient`
  return res.status(200).json({
    ok: false,
    configured: false,
    recipient,
  });
}
