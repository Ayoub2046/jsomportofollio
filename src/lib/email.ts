import { DEFAULT_CONTACT_EMAIL } from "../utils/data";
import {
  fetchReceivingEmailRest,
  isSupabaseRestConfigured,
  submitLeadRest,
} from "./supabase-rest";

export interface VisitorInquiryPayload {
  email: string;
  name?: string;
  message?: string;
  source?: string;
  honeypot?: string;
  fallbackRecipient?: string;
  isTest?: boolean;
}

export interface EmailDeliveryResult {
  ok: boolean;
  recipient: string;
  provider?: "smtp" | "resend" | "formsubmit" | "supabase";
  needsActivation?: boolean;
  activationMessage?: string;
  error?: string;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

async function sendViaServerlessApi(payload: {
  email: string;
  name: string;
  message: string;
  source: string;
  honeypot: string;
  isTest: boolean;
}): Promise<{
  handled: boolean;
  ok: boolean;
  provider?: "smtp" | "resend";
  recipient?: string;
  error?: string;
}> {
  try {
    const res = await fetch("/api/send-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: payload.email,
        name: payload.name,
        message: payload.message,
        source: payload.source,
        _honey: payload.honeypot,
        isTest: payload.isTest,
      }),
    });

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      // Running in local static dev (`astro dev`) or static host without `/api`
      return { handled: false, ok: false };
    }

    const data = (await res.json()) as {
      ok?: boolean;
      configured?: boolean;
      provider?: "smtp" | "resend";
      recipient?: string;
      error?: string;
    };

    if (data.ok) {
      return {
        handled: true,
        ok: true,
        provider: data.provider,
        recipient: data.recipient,
      };
    }

    // Server explicitly reported SMTP/Resend is not configured -> fall back to FormSubmit
    if (data.configured === false) {
      return {
        handled: false,
        ok: false,
        recipient: data.recipient,
      };
    }

    // Server provider was configured, so surface error or allow fallback
    return {
      handled: false,
      ok: false,
      recipient: data.recipient,
      error: data.error,
    };
  } catch {
    return { handled: false, ok: false };
  }
}

async function sendViaFormSubmitAjax(params: {
  recipient: string;
  brandName: string;
  visitorEmail: string;
  visitorName: string;
  message: string;
  source: string;
  isTest: boolean;
}): Promise<{
  ok: boolean;
  needsActivation?: boolean;
  message?: string;
  error?: string;
}> {
  const cleanSummaryMessage =
    params.message ||
    (params.source === "hero_form"
      ? "Visitor requested to get started via the Hero email form."
      : "New visitor inquiry submitted from your website.");

  const subject = params.isTest
    ? `[${params.brandName}] Test Email Delivery Verification`
    : `[${params.brandName}] New Website Inquiry from ${params.visitorName || params.visitorEmail}`;

  try {
    const res = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(params.recipient)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: params.visitorName || "Website Visitor",
          email: params.visitorEmail,
          message: cleanSummaryMessage,
          source: params.source,
          _subject: subject,
          _replyto: params.visitorEmail,
          _template: "table",
          _captcha: "false",
        }),
      }
    );

    const data = (await res.json().catch(() => ({}))) as {
      success?: string | boolean;
      message?: string;
    };

    const isSuccess = data.success === true || data.success === "true";
    if (isSuccess) {
      return { ok: true, message: data.message };
    }

    const msg = String(data.message || "");
    if (/activat/i.test(msg)) {
      // FormSubmit sent the one-time activation email directly to `params.recipient`
      return {
        ok: true,
        needsActivation: true,
        message: msg,
      };
    }

    return {
      ok: false,
      error: msg || "Email service could not deliver the message right now.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error while sending email.",
    };
  }
}

export async function deliverVisitorInquiry(
  payload: VisitorInquiryPayload
): Promise<EmailDeliveryResult> {
  const visitorEmail = (payload.email || "").trim();
  const visitorName = (payload.name || "").trim();
  const message = (payload.message || "").trim();
  const source = (payload.source || "website").trim();
  const honeypot = (payload.honeypot || "").trim();
  const isTest = Boolean(payload.isTest);

  if (honeypot) {
    return {
      ok: true,
      recipient: payload.fallbackRecipient || DEFAULT_CONTACT_EMAIL,
    };
  }

  if (!isValidEmail(visitorEmail)) {
    return {
      ok: false,
      recipient: payload.fallbackRecipient || DEFAULT_CONTACT_EMAIL,
      error: "Please enter a valid email address.",
    };
  }

  // Always fetch the latest admin-configured receiving email from Supabase
  const { contactEmail, brandName } = await fetchReceivingEmailRest(
    payload.fallbackRecipient || DEFAULT_CONTACT_EMAIL
  );
  const recipient = isValidEmail(contactEmail) ? contactEmail : DEFAULT_CONTACT_EMAIL;

  // Save lead to Supabase in parallel (for non-test visitor inquiries)
  const leadSavePromise =
    !isTest && isSupabaseRestConfigured()
      ? submitLeadRest({
          email: visitorEmail,
          name: visitorName,
          message,
          source,
        })
      : Promise.resolve({ ok: false });

  // 1. Try serverless direct email endpoint (/api/send-email via SMTP or Resend)
  const [leadRes, apiRes] = await Promise.all([
    leadSavePromise,
    sendViaServerlessApi({
      email: visitorEmail,
      name: visitorName,
      message,
      source,
      honeypot,
      isTest,
    }),
  ]);

  if (apiRes.handled && apiRes.ok) {
    return {
      ok: true,
      recipient: apiRes.recipient || recipient,
      provider: apiRes.provider,
    };
  }

  const effectiveRecipient =
    apiRes.recipient && isValidEmail(apiRes.recipient) ? apiRes.recipient : recipient;

  // 2. Zero-config direct inbox delivery via FormSubmit AJAX to the live admin email
  const fsRes = await sendViaFormSubmitAjax({
    recipient: effectiveRecipient,
    brandName,
    visitorEmail,
    visitorName,
    message,
    source,
    isTest,
  });

  if (fsRes.ok) {
    return {
      ok: true,
      recipient: effectiveRecipient,
      provider: "formsubmit",
      needsActivation: fsRes.needsActivation,
      activationMessage: fsRes.message,
    };
  }

  // If FormSubmit failed (e.g. offline/blocked) but Supabase saved the lead, don't lose the visitor inquiry
  if (!isTest && leadRes.ok) {
    return {
      ok: true,
      recipient: effectiveRecipient,
      provider: "supabase",
    };
  }

  return {
    ok: false,
    recipient: effectiveRecipient,
    error: apiRes.error || fsRes.error || "Could not send your message right now. Please try again.",
  };
}
