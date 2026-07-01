/**
 * Cloudflare Turnstile - server-side token verification.
 *
 * Behavior summary:
 *   - Production (NODE_ENV==='production'):
 *       TURNSTILE_SECRET_KEY missing  -> throws (hard fail; blocks submission).
 *       Token verify fails            -> returns { ok: false }.
 *       Network / fetch error         -> throws (hard fail).
 *   - Non-production (local dev / CI):
 *       TURNSTILE_SECRET_KEY missing  -> logs a warning and returns { ok: true }
 *                                       so local dev works without creds.
 *       Token verify fails            -> returns { ok: false }.
 *       Network / fetch error         -> logs a warning, returns { ok: true }
 *                                       (dev-only permissive fallback).
 */

import "server-only";

const VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileResult =
  | { ok: true }
  | { ok: false; reason: string };

export async function verifyTurnstile(
  token: string | null | undefined,
): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const isProd = process.env.NODE_ENV === "production";

  if (!secret) {
    if (isProd) {
      // Hard fail: no Turnstile secret in production is a misconfiguration.
      throw new Error(
        "[Turnstile] TURNSTILE_SECRET_KEY is not set in production - submission blocked.",
      );
    }
    // Dev/CI fallback: allow but warn.
    console.warn(
      "[Turnstile] TURNSTILE_SECRET_KEY not set - skipping verification (non-production only).",
    );
    return { ok: true };
  }

  if (!token) {
    return { ok: false, reason: "missing_token" };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });

    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      // Abort after 5 s to avoid hanging the server action.
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      throw new Error(`Turnstile HTTP ${res.status}`);
    }

    const json = (await res.json()) as { success: boolean; "error-codes"?: string[] };

    if (!json.success) {
      const codes = (json["error-codes"] ?? []).join(",");
      console.warn("[Turnstile] Verification failed:", codes);
      return { ok: false, reason: codes || "verification_failed" };
    }

    return { ok: true };
  } catch (err) {
    if (isProd) {
      // Hard fail in production: a broken Turnstile check is unsafe.
      throw err;
    }
    // Dev/CI permissive fallback.
    console.warn("[Turnstile] Verification error (non-production; allowing):", err);
    return { ok: true };
  }
}
