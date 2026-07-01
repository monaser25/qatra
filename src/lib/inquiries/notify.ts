/**
 * Resend email notification - sends a plain-text + minimal HTML email to the
 * management/team address when a new inquiry is submitted.
 *
 * Uses the Resend REST API directly (no SDK dependency).
 *
 * Behavior:
 *   - RESEND_API_KEY or RESEND_FROM_EMAIL or LEAD_NOTIFICATION_EMAIL missing
 *     -> logs a safe warning, returns { ok: false, skipped: true }.
 *     Inquiry submission still succeeds.
 *   - Email send fails (Resend error or network error)
 *     -> logs a safe warning, returns { ok: false, skipped: false }.
 *     Inquiry submission still succeeds.
 *
 * Client autoresponder is NOT implemented here (see follow-up notes in
 * docs/SECURITY.md).
 */

import "server-only";

const RESEND_API_URL = "https://api.resend.com/emails";

export type NotifyResult =
  | { ok: true }
  | { ok: false; skipped: boolean; reason?: string };

export interface InquiryNotificationPayload {
  inquiryId: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  serviceLabel: string | null;
  budgetRange: string | null;
  timeline: string | null;
  message: string;
  fileCount: number;
  locale: string;
}

function escapeHtml(val: string | null | undefined): string {
  if (!val) return "";
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function subjectPart(val: string | null | undefined, fallback: string): string {
  return val?.replace(/[\r\n]+/g, " ").trim() || fallback;
}

function buildHtml(p: InquiryNotificationPayload): string {
  const row = (label: string, value: string | null | undefined) =>
    value
      ? `<tr><td style="padding:4px 12px 4px 0;font-weight:600;white-space:nowrap;vertical-align:top">${label}</td><td style="padding:4px 0">${value}</td></tr>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>New Inquiry</title></head>
<body style="font-family:sans-serif;color:#1a1a1a;background:#f5f5f5;padding:24px">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:8px;padding:28px;border:1px solid #e0e0e0">
    <h2 style="margin-top:0;font-size:1.2rem">New inquiry - Sanad Production</h2>
    <table style="border-collapse:collapse;width:100%">
      ${row("Name", escapeHtml(p.name))}
      ${row("Email", escapeHtml(p.email))}
      ${row("Phone", escapeHtml(p.phone))}
      ${row("Company", escapeHtml(p.company))}
      ${row("Service", escapeHtml(p.serviceLabel))}
      ${row("Budget", escapeHtml(p.budgetRange))}
      ${row("Timeline", escapeHtml(p.timeline))}
      ${row("Locale", escapeHtml(p.locale))}
      ${p.fileCount > 0 ? row("Attachments", String(p.fileCount)) : ""}
    </table>
    <hr style="margin:16px 0;border:none;border-top:1px solid #e0e0e0">
    <p style="margin:0;font-weight:600">Message:</p>
    <p style="margin:8px 0 0;white-space:pre-wrap;background:#f9f9f9;padding:12px;border-radius:4px;border:1px solid #e0e0e0">${escapeHtml(p.message)}</p>
    <hr style="margin:16px 0;border:none;border-top:1px solid #e0e0e0">
    <p style="margin:0;font-size:.8rem;color:#888">ID: ${escapeHtml(p.inquiryId)}</p>
  </div>
</body>
</html>`;
}

function buildText(p: InquiryNotificationPayload): string {
  const line = (label: string, value: string | null | undefined) =>
    value ? `${label}: ${value}\n` : "";

  return [
    "New inquiry - Sanad Production\n",
    line("Name", p.name),
    line("Email", p.email),
    line("Phone", p.phone),
    line("Company", p.company),
    line("Service", p.serviceLabel),
    line("Budget", p.budgetRange),
    line("Timeline", p.timeline),
    line("Locale", p.locale),
    p.fileCount > 0 ? `Attachments: ${p.fileCount}\n` : "",
    "\nMessage:\n",
    p.message,
    `\n\nID: ${p.inquiryId}`,
  ].join("");
}

export async function sendInquiryNotification(
  payload: InquiryNotificationPayload,
): Promise<NotifyResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const to = process.env.LEAD_NOTIFICATION_EMAIL;

  if (!apiKey || !from || !to) {
    console.warn(
      "[notify] Resend env vars not configured (RESEND_API_KEY / RESEND_FROM_EMAIL / LEAD_NOTIFICATION_EMAIL). Skipping email notification.",
    );
    return { ok: false, skipped: true };
  }

  const subjectName = subjectPart(payload.name, "Unknown contact");
  const subjectService = subjectPart(payload.serviceLabel, "Sanad Production");
  const subject = `New inquiry from ${subjectName} - ${subjectService}`;

  const body = {
    from,
    to: [to],
    subject,
    html: buildHtml(payload),
    text: buildText(payload),
    tags: [{ name: "inquiry_id", value: payload.inquiryId.replace(/-/g, "") }],
  };

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.warn(`[notify] Resend API error ${res.status}:`, detail);
      return { ok: false, skipped: false, reason: `HTTP ${res.status}` };
    }

    return { ok: true };
  } catch (err) {
    console.warn("[notify] Failed to send inquiry notification email:", err);
    return { ok: false, skipped: false, reason: String(err) };
  }
}
