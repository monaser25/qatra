"use server";

import { createHash, randomUUID } from "crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

import { verifyTurnstile } from "./turnstile";
import { checkContactRateLimit } from "./upstash-rate-limit";
import { sendInquiryNotification } from "./notify";

type Locale = (typeof routing.locales)[number];
type InquiryStatus = Database["public"]["Enums"]["inquiry_status"];

const VALID_STATUSES: InquiryStatus[] = [
  "new",
  "replied",
  "qualified",
  "in-progress",
  "rejected",
  "converted",
];

// ---------------------------------------------------------------------------
// State types
// ---------------------------------------------------------------------------

export type InquiryActionState = Readonly<{
  status: "idle" | "success" | "error";
  messageKey: string | null;
  fieldErrors?: Partial<Record<"name" | "email" | "service" | "message", true>>;
}>;

export type UpdateStatusState = Readonly<{
  status: "idle" | "success" | "error";
  messageKey: string | null;
}>;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function tf(formData: FormData, name: string): string {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim() : "";
}

function cap(val: string, max: number): string {
  return val.slice(0, max);
}

function firstHop(value: string | null): string | null {
  return value?.split(",")[0]?.trim() || null;
}

/**
 * Compute a salted SHA-256 hash of the IP address.
 *
 * Salt source priority:
 *   1. IP_HASH_PEPPER env var (production requirement - add to .env.local).
 *   2. If env var missing in non-production, uses a documented static dev
 *      fallback ("dev-only-pepper") and logs a warning.
 *   3. If env var missing in production, returns null (handled by early failure in caller).
 */
function saltedIpHash(ip: string): string | null {
  if (ip === "unknown") return null;

  const pepper = process.env.IP_HASH_PEPPER;
  if (!pepper) {
    if (process.env.NODE_ENV === "production") {
      return null;
    }
    console.warn(
      "[submitInquiry] IP_HASH_PEPPER not set - using static dev fallback (non-production only).",
    );
  }

  const effectivePepper = pepper ?? "dev-only-pepper";
  return createHash("sha256")
    .update(effectivePepper + ip)
    .digest("hex");
}

// ---------------------------------------------------------------------------
// submitInquiry — called from FullContactForm via useActionState
// ---------------------------------------------------------------------------

export async function submitInquiry(
  locale: Locale,
  _prevState: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  // ── 1. Honeypot check ────────────────────────────────────────────────────
  const honeypot = tf(formData, "company_url");
  if (honeypot) {
    // Return success to deceive bots — insert nothing.
    return { status: "success", messageKey: "Contact.form.success" };
  }

  // ── 2. Turnstile verification ────────────────────────────────────────────
  const turnstileToken = tf(formData, "cf-turnstile-response") || null;
  try {
    const tsResult = await verifyTurnstile(turnstileToken);
    if (!tsResult.ok) {
      return {
        status: "error",
        messageKey: "Contact.form.turnstileFailed",
      };
    }
  } catch (err) {
    // verifyTurnstile only throws in production (misconfig or hard network failure).
    console.error("[submitInquiry] Turnstile hard failure:", err);
    return {
      status: "error",
      messageKey: "Contact.form.serverError",
    };
  }

  // ── 3. Rate limit ────────────────────────────────────────────────────────
  if (process.env.NODE_ENV === "production" && !process.env.IP_HASH_PEPPER) {
    console.error("[submitInquiry] IP_HASH_PEPPER is not configured in production.");
    return {
      status: "error",
      messageKey: "Contact.form.serverError",
    };
  }

  const headerStore = await headers();
  const ip =
    firstHop(headerStore.get("x-forwarded-for")) ??
    firstHop(headerStore.get("x-real-ip")) ??
    "unknown";

  // Use salted hash as the rate-limit key - never store/log raw IP.
  const ipHash = saltedIpHash(ip);
  const rlIdentifier = ipHash ?? "unknown";

  const limit = await checkContactRateLimit(
    "contact-inquiry",
    rlIdentifier,
    { limit: 5, windowMs: 10 * 60 * 1000 },
  );

  if (limit.limited) {
    return {
      status: "error",
      messageKey: "Contact.form.rateLimited",
    };
  }

  // ── 4. Server-side validation ────────────────────────────────────────────
  const name = cap(tf(formData, "name"), 200);
  const email = cap(tf(formData, "email"), 320);
  const phone = cap(tf(formData, "phone"), 200) || null;
  const company = cap(tf(formData, "company"), 200) || null;
  const serviceLabel = cap(tf(formData, "service"), 200) || null;
  const budgetRange = cap(tf(formData, "budget"), 200) || null;
  const timeline = cap(tf(formData, "timeline"), 200) || null;
  const message = cap(tf(formData, "message"), 5000);
  const linksRaw = cap(tf(formData, "links"), 2048);
  const utmSource = cap(tf(formData, "utm_source"), 200) || null;
  const utmMedium = cap(tf(formData, "utm_medium"), 200) || null;
  const utmCampaign = cap(tf(formData, "utm_campaign"), 200) || null;
  const referrer = cap(tf(formData, "referrer"), 500) || null;

  const fieldErrors: InquiryActionState["fieldErrors"] = {};

  if (!name) fieldErrors.name = true;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) fieldErrors.email = true;

  if (!serviceLabel) fieldErrors.service = true;
  if (!message) fieldErrors.message = true;

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", messageKey: "Contact.form.serverError", fieldErrors };
  }

  // ── 5. reference_links ───────────────────────────────────────────────────
  let referenceLinks: string[] = [];
  try {
    if (linksRaw) {
      new URL(linksRaw); // throws if invalid
      referenceLinks = [linksRaw];
    }
  } catch {
    referenceLinks = [];
  }

  // ── 6. user_agent ─────────────────────────────────────────────────────────
  const userAgent =
    cap(headerStore.get("user-agent") ?? "", 512) || null;

  // ── 7. File read & validation ───────────────────────────────────────────
  const ALLOWED_MIME_TO_EXT: Record<string, string> = {
    "application/pdf": "pdf",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
  };
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const MAX_FILE_COUNT = 5;

  const files = formData.getAll("files").filter(
    (f): f is File => f instanceof File && f.size > 0,
  );

  if (files.length > 0) {
    if (files.length > MAX_FILE_COUNT) {
      return { status: "error", messageKey: "Contact.form.fileError" };
    }
    for (const file of files) {
      const ext = ALLOWED_MIME_TO_EXT[file.type];
      if (!ext) {
        return { status: "error", messageKey: "Contact.form.fileError" };
      }
      if (file.size > MAX_FILE_SIZE) {
        return { status: "error", messageKey: "Contact.form.fileError" };
      }
    }
  }

  // ── 8. Atomic Upload and Database Insert ──────────────────────────────────
  const inquiryId = randomUUID();
  const uploadedPaths: string[] = [];
  const fileMetadataList: Array<{
    storage_path: string;
    original_filename: string;
    mime_type: string;
    size_bytes: number;
  }> = [];

  const adminSupabase = createAdminClient();

  if (files.length > 0) {
    let uploadSuccess = true;
    for (const file of files) {
      const ext = ALLOWED_MIME_TO_EXT[file.type];
      const fileId = randomUUID();
      const storagePath = `inquiries/${inquiryId}/${fileId}.${ext}`;

      const { error: uploadError } = await adminSupabase.storage
        .from("inquiry-files")
        .upload(storagePath, file, { contentType: file.type, upsert: false });

      if (uploadError) {
        console.error("[submitInquiry] File upload failed:", uploadError);
        uploadSuccess = false;
        break;
      }

      uploadedPaths.push(storagePath);
      fileMetadataList.push({
        storage_path: storagePath,
        original_filename: file.name,
        mime_type: file.type,
        size_bytes: file.size,
      });
    }

    if (!uploadSuccess) {
      if (uploadedPaths.length > 0) {
        try {
          await adminSupabase.storage.from("inquiry-files").remove(uploadedPaths);
        } catch (removeErr) {
          console.error("[submitInquiry] Rollback upload removal failed:", removeErr);
        }
      }
      return { status: "error", messageKey: "Contact.form.fileError" };
    }
  }

  // Now insert the inquiry
  try {
    const { error: inquiryError } = await adminSupabase.from("inquiries").insert({
      id: inquiryId,
      name,
      email,
      phone,
      company,
      service_label: serviceLabel,
      budget_range: budgetRange,
      timeline,
      message,
      reference_links: referenceLinks,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      referrer,
      lead_source: "contact_form",
      ip_hash: ipHash,
      user_agent: userAgent,
    });

    if (inquiryError) {
      console.error(
        "[submitInquiry] DB inquiry insert error:",
        inquiryError.code,
        inquiryError.message,
      );
      if (uploadedPaths.length > 0) {
        try {
          await adminSupabase.storage.from("inquiry-files").remove(uploadedPaths);
        } catch (removeErr) {
          console.error("[submitInquiry] Rollback upload removal failed:", removeErr);
        }
      }
      return { status: "error", messageKey: "Contact.form.serverError" };
    }

    // Now insert files if any
    if (fileMetadataList.length > 0) {
      const filesToInsert = fileMetadataList.map((meta) => ({
        inquiry_id: inquiryId,
        storage_path: meta.storage_path,
        original_filename: meta.original_filename,
        mime_type: meta.mime_type,
        size_bytes: meta.size_bytes,
        scan_status: "pending",
      }));

      const { error: filesError } = await adminSupabase
        .from("inquiry_files")
        .insert(filesToInsert);

      if (filesError) {
        console.error(
          "[submitInquiry] DB inquiry_files insert error:",
          filesError.code,
          filesError.message,
        );
        // Rollback:
        // 1. Delete inquiry
        await adminSupabase.from("inquiries").delete().eq("id", inquiryId);
        // 2. Delete storage files
        if (uploadedPaths.length > 0) {
          try {
            await adminSupabase.storage.from("inquiry-files").remove(uploadedPaths);
          } catch (removeErr) {
            console.error("[submitInquiry] Rollback upload removal failed:", removeErr);
          }
        }
        return { status: "error", messageKey: "Contact.form.serverError" };
      }
    }
  } catch (err) {
    console.error("[submitInquiry] Unexpected insert/upload error:", err);
    if (uploadedPaths.length > 0) {
      try {
        await adminSupabase.storage.from("inquiry-files").remove(uploadedPaths);
      } catch (removeErr) {
        console.error("[submitInquiry] Rollback upload removal failed:", removeErr);
      }
    }
    return { status: "error", messageKey: "Contact.form.serverError" };
  }

  // ── 9. Email notification (best-effort - failure does not fail submission) ──
  const notifyResult = await sendInquiryNotification({
    inquiryId,
    name,
    email,
    phone,
    company,
    serviceLabel,
    budgetRange,
    timeline,
    message,
    fileCount: fileMetadataList.length,
    locale,
  }).catch((err) => {
    console.warn("[submitInquiry] Unexpected notify error:", err);
    return { ok: false as const, skipped: false, reason: String(err) };
  });

  if (!notifyResult.ok) {
    console.warn("[submitInquiry] Notification dispatch unsuccessful.");
  }

  return { status: "success", messageKey: "Contact.form.success" };
}

// ---------------------------------------------------------------------------
// updateInquiryStatus — called from the admin inquiries view
// ---------------------------------------------------------------------------

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
): Promise<UpdateStatusState> {
  // ── 1. Auth / capabilities check ─────────────────────────────────────────
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageInquiries) {
    return { status: "error", messageKey: "Admin.inquiries.errors.notAuthorized" };
  }

  // ── 2. Validate status value ─────────────────────────────────────────────
  if (!VALID_STATUSES.includes(status)) {
    return { status: "error", messageKey: "Admin.inquiries.errors.invalidStatus" };
  }

  // ── 3. Update via RLS-scoped client ──────────────────────────────────────
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("inquiries")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("[updateInquiryStatus] DB error:", error.code, error.message);
      return { status: "error", messageKey: "Admin.inquiries.errors.database" };
    }
  } catch (err) {
    console.error("[updateInquiryStatus] Unexpected error:", err);
    return { status: "error", messageKey: "Admin.inquiries.errors.database" };
  }

  // ── 4. Revalidate admin inquiries routes ─────────────────────────────────
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}/admin/inquiries`);
  }

  return { status: "success", messageKey: "Admin.inquiries.statusUpdated" };
}

// ---------------------------------------------------------------------------
// getInquiryFileUrl — creates a short-lived signed URL for an attachment
// ---------------------------------------------------------------------------

export async function getInquiryFileUrl(
  fileId: string,
): Promise<{ url: string } | { error: string }> {
  // ── 1. Auth / capabilities check ─────────────────────────────────────────
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageInquiries) {
    return { error: "Admin.inquiries.errors.notAuthorized" };
  }

  // ── 2. Look up the file path via user-session client (respects RLS) ──────
  try {
    const supabase = await createClient();
    const { data: fileRow, error: fetchError } = await supabase
      .from("inquiry_files")
      .select("storage_path")
      .eq("id", fileId)
      .maybeSingle();

    if (fetchError || !fileRow) {
      console.error("[getInquiryFileUrl] File fetch error:", fetchError);
      return { error: "Admin.inquiries.errors.fileNotFound" };
    }

    // ── 3. Generate signed URL via service-role client ──────────────────────
    const adminSupabase = createAdminClient();
    const { data: signedData, error: signedError } = await adminSupabase.storage
      .from("inquiry-files")
      .createSignedUrl(fileRow.storage_path, 60);

    if (signedError || !signedData?.signedUrl) {
      console.error("[getInquiryFileUrl] Signed URL creation error:", signedError);
      return { error: "Admin.inquiries.errors.signedUrlFailed" };
    }

    return { url: signedData.signedUrl };
  } catch (err) {
    console.error("[getInquiryFileUrl] Unexpected error:", err);
    return { error: "Admin.inquiries.errors.database" };
  }
}

// ---------------------------------------------------------------------------
// exportInquiriesCsv — called from the admin inquiries view
// ---------------------------------------------------------------------------

export type ExportInquiriesResult =
  | { ok: true; filename: string; csv: string }
  | { ok: false; messageKey: string };

export async function exportInquiriesCsv(): Promise<ExportInquiriesResult> {
  // ── 1. Auth / capabilities check ─────────────────────────────────────────
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageInquiries) {
    return { ok: false, messageKey: "Admin.inquiries.errors.notAuthorized" };
  }

  // ── 2. Fetch via RLS client ──────────────────────────────────────────────
  try {
    const supabase = await createClient();
    const { data: inquiries, error: fetchError } = await supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      console.error("[exportInquiriesCsv] DB error:", fetchError.code, fetchError.message);
      return { ok: false, messageKey: "Admin.inquiries.errors.database" };
    }

    const rows = inquiries ?? [];
    const attachmentCounts = new Map<string, number>();

    // ── 3. Fetch attachment counts ─────────────────────────────────────────
    if (rows.length > 0) {
      const inquiryIds = rows.map((r) => r.id);
      const { data: filesData, error: filesError } = await supabase
        .from("inquiry_files")
        .select("inquiry_id")
        .in("inquiry_id", inquiryIds);

      if (!filesError && filesData) {
        for (const file of filesData) {
          attachmentCounts.set(
            file.inquiry_id,
            (attachmentCounts.get(file.inquiry_id) || 0) + 1,
          );
        }
      }
    }

    // ── 4. Build CSV ───────────────────────────────────────────────────────
    const headers = [
      "created_at",
      "status",
      "priority",
      "name",
      "email",
      "phone",
      "company",
      "service_label",
      "budget_range",
      "timeline",
      "message",
      "reference_links",
      "lead_source",
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "referrer",
      "user_agent",
      "attachment_count",
    ];

    const cell = (v: unknown) => '"' + String(v ?? "").replace(/"/g, '""') + '"';

    let csvContent = "";
    // Prepend UTF-8 BOM
    csvContent += "\uFEFF";
    csvContent += headers.join(",") + "\r\n";

    for (const row of rows) {
      const line = [
        row.created_at ? new Date(row.created_at).toISOString() : "",
        row.status,
        row.priority !== null ? String(row.priority) : "",
        row.name,
        row.email,
        row.phone,
        row.company,
        row.service_label,
        row.budget_range,
        row.timeline,
        row.message,
        row.reference_links ? row.reference_links.join(" | ") : "",
        row.lead_source,
        row.utm_source,
        row.utm_medium,
        row.utm_campaign,
        row.referrer,
        row.user_agent,
        String(attachmentCounts.get(row.id) || 0),
      ].map(cell).join(",");

      csvContent += line + "\r\n";
    }

    const filename = `qatra-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    return { ok: true, filename, csv: csvContent };
  } catch (err) {
    console.error("[exportInquiriesCsv] Unexpected error:", err);
    return { ok: false, messageKey: "Admin.inquiries.errors.database" };
  }
}
