"use client";

import { useEffect, useRef, useActionState, useState, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";

import {
  submitInquiry,
  type InquiryActionState,
} from "@/lib/inquiries/actions";

// ---------------------------------------------------------------------------
// Turnstile widget — rendered only on the client.
// If NEXT_PUBLIC_TURNSTILE_SITE_KEY is not set, the widget is skipped (renders
// nothing) and submission proceeds without a client-side token.  The server
// action handles the missing-token case gracefully (allows in non-production,
// blocks in production).
// ---------------------------------------------------------------------------

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        params: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": () => void;
          theme?: "auto" | "light" | "dark";
          size?: "normal" | "compact" | "flexible";
        },
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

function TurnstileWidget({
  onToken,
  onExpire,
  widgetRef,
}: {
  onToken: (token: string) => void;
  onExpire: () => void;
  widgetRef: React.MutableRefObject<string | null>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;

    function mount() {
      if (!containerRef.current || !window.turnstile) return;
      if (widgetRef.current) return; // already mounted
      widgetRef.current = window.turnstile.render(containerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: onToken,
        "expired-callback": onExpire,
        "error-callback": onExpire,
        theme: "auto",
      });
    }

    if (window.turnstile) {
      mount();
      return;
    }

    // Load the Turnstile script lazily.
    if (!document.getElementById("cf-turnstile-script")) {
      const script = document.createElement("script");
      script.id = "cf-turnstile-script";
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = mount;
      document.head.appendChild(script);
    } else {
      // Script already loading — poll briefly.
      const interval = setInterval(() => {
        if (window.turnstile) {
          clearInterval(interval);
          mount();
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [onToken, onExpire, widgetRef]);

  if (!TURNSTILE_SITE_KEY) return null;

  return (
    <div
      ref={containerRef}
      style={{ margin: "0 0 14px" }}
      aria-label="Human verification challenge"
    />
  );
}

// ---------------------------------------------------------------------------

const initialState: InquiryActionState = {
  status: "idle",
  messageKey: null,
};

export function FullContactForm() {
  const t = useTranslations("Contact.form");
  const tRoot = useTranslations();
  const locale = useLocale() as "en" | "ar";

  const boundAction = submitInquiry.bind(null, locale);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Turnstile token state
  const turnstileTokenRef = useRef<HTMLInputElement>(null);
  const turnstileWidgetId = useRef<string | null>(null);

  const handleTurnstileToken = useCallback((token: string) => {
    if (turnstileTokenRef.current) {
      turnstileTokenRef.current.value = token;
    }
  }, []);

  const handleTurnstileExpire = useCallback(() => {
    if (turnstileTokenRef.current) {
      turnstileTokenRef.current.value = "";
    }
  }, []);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [clientFileError, setClientFileError] = useState<string | null>(null);

  const ALLOWED_MIME_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/png",
    "image/jpeg",
    "image/webp",
  ];
  const ALLOWED_EXTS = [".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg", ".webp"];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setClientFileError(null);
    const filesList = e.target.files;
    if (!filesList) {
      setSelectedFiles([]);
      return;
    }
    const filesArray = Array.from(filesList);
    if (filesArray.length === 0) {
      setSelectedFiles([]);
      return;
    }

    if (filesArray.length > 5) {
      setClientFileError(t("files.errors.tooMany"));
      setSelectedFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    for (const file of filesArray) {
      const hasValidType =
        ALLOWED_MIME_TYPES.includes(file.type) ||
        ALLOWED_EXTS.some((ext) => file.name.toLowerCase().endsWith(ext));

      if (!hasValidType) {
        setClientFileError(t("files.errors.badType"));
        setSelectedFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setClientFileError(t("files.errors.tooLarge"));
        setSelectedFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
    }

    setSelectedFiles(filesArray);
  };

  // Populate hidden UTM / referrer fields from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const form = formRef.current;
    if (form) {
      ["utm_source", "utm_medium", "utm_campaign"].forEach((k) => {
        const h = form.querySelector(`[name="${k}"]`) as HTMLInputElement | null;
        if (h) h.value = params.get(k) || "";
      });
      const ref = form.querySelector('[name="referrer"]') as HTMLInputElement | null;
      if (ref) ref.value = document.referrer || "direct";
    }
  }, []);

  // Reset form on successful submission
  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      // Reset Turnstile widget
      if (turnstileWidgetId.current && window.turnstile) {
        window.turnstile.reset(turnstileWidgetId.current);
      }
      if (turnstileTokenRef.current) {
        turnstileTokenRef.current.value = "";
      }
      setTimeout(() => {
        setSelectedFiles([]);
        setClientFileError(null);
      }, 0);
    }
  }, [state.status]);

  const showSuccess = state.status === "success";
  const showError = state.status === "error" && !!state.messageKey;
  const fieldErrors = state.fieldErrors ?? {};

  const handleFileDropClick = () => {
    fileInputRef.current?.click();
  };

  const getFieldClass = (field: keyof typeof fieldErrors) =>
    `field${fieldErrors[field] ? " err" : ""}`;

  return (
    <form
      className="form reveal d2"
      id="contactForm"
      noValidate
      action={formAction}
      ref={formRef}
    >
      {/* Honeypot — hidden from real users, checked server-side */}
      <div className="honeypot">
        <label>
          {t("honeypot")}
          <input type="text" name="company_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {/* Hidden UTM / referrer fields — populated on mount */}
      <input type="hidden" name="utm_source" />
      <input type="hidden" name="utm_medium" />
      <input type="hidden" name="utm_campaign" />
      <input type="hidden" name="referrer" />

      {/* Turnstile token — populated by the widget callback */}
      <input
        type="hidden"
        name="cf-turnstile-response"
        ref={turnstileTokenRef}
      />

      <div className="form-row">
        <div className={getFieldClass("name")}>
          <label>{t("labels.name")} <span className="req">*</span></label>
          <input
            type="text"
            name="name"
            data-required
            placeholder={t("placeholders.name")}
          />
          <div className="msg">{t("errors.name")}</div>
        </div>
        <div className={getFieldClass("email")}>
          <label>{t("labels.email")} <span className="req">*</span></label>
          <input
            type="email"
            name="email"
            data-required
            placeholder={t("placeholders.email")}
          />
          <div className="msg">{t("errors.email")}</div>
        </div>
      </div>

      <div className="form-row">
        <div className="field">
          <label>{t("labels.phone")}</label>
          <input type="tel" name="phone" placeholder={t("placeholders.phone")} />
        </div>
        <div className="field">
          <label>{t("labels.company")}</label>
          <input type="text" name="company" placeholder={t("placeholders.company")} />
        </div>
      </div>

      <div className="form-row">
        <div className={getFieldClass("service")}>
          <label>{t("labels.service")} <span className="req">*</span></label>
          <select name="service" data-required defaultValue="">
            <option value="" disabled>{t("options.select")}</option>
            <option value="App Design">{t("options.services.appDesign")}</option>
            <option value="Web Design">{t("options.services.webDesign")}</option>
            <option value="Social Media Management">{t("options.services.socialMedia")}</option>
            <option value="Marketing Strategy">{t("options.services.marketing")}</option>
            <option value="Branding">{t("options.services.branding")}</option>
            <option value="UI/UX Design">{t("options.services.uiux")}</option>
            <option value="Landing Page">{t("options.services.landing")}</option>
            <option value="E-commerce">{t("options.services.ecommerce")}</option>
            <option value="Website Redesign">{t("options.services.redesign")}</option>
            <option value="Graphic Design">{t("options.services.graphic")}</option>
            <option value="Full Brand Package">{t("options.services.fullBrand")}</option>
          </select>
          <div className="msg">{t("errors.service")}</div>
        </div>
        <div className="field">
          <label>{t("labels.budget")}</label>
          <select name="budget" defaultValue="">
            <option value="" disabled>{t("options.select")}</option>
            <option value="Under $3k">{t("options.budget.b1")}</option>
            <option value="$3k – $7k">{t("options.budget.b2")}</option>
            <option value="$7k – $15k">{t("options.budget.b3")}</option>
            <option value="$15k – $30k">{t("options.budget.b4")}</option>
            <option value="$30k+">{t("options.budget.b5")}</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label>{t("labels.timeline")}</label>
        <select name="timeline" defaultValue="">
          <option value="" disabled>{t("options.select")}</option>
          <option value="ASAP">{t("options.timeline.t1")}</option>
          <option value="Within 1 month">{t("options.timeline.t2")}</option>
          <option value="1–3 months">{t("options.timeline.t3")}</option>
          <option value="3+ months">{t("options.timeline.t4")}</option>
          <option value="Just exploring">{t("options.timeline.t5")}</option>
        </select>
      </div>

      <div className={getFieldClass("message")}>
        <label>{t("labels.message")} <span className="req">*</span></label>
        <textarea
          name="message"
          data-required
          placeholder={t("placeholders.message")}
        />
        <div className="msg">{t("errors.message")}</div>
      </div>

      <div className="field">
        <label>{t("labels.links")}</label>
        <input type="url" name="links" placeholder={t("placeholders.links")} />
      </div>

      {/* File upload */}
      <div className="field">
        <label>{t("labels.attachments")}</label>
        <div className="file-drop" onClick={handleFileDropClick} style={{ cursor: "pointer" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 16V4M7 9l5-5 5 5" />
            <path d="M5 16v3a2 2 0 002 2h10a2 2 0 002-2v-3" />
          </svg>
          <div className="fd-text">
            {selectedFiles.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span>{t("files.selected", { count: selectedFiles.length })}</span>
                <span style={{ fontSize: ".8rem", opacity: 0.8, wordBreak: "break-all" }}>
                  {selectedFiles.map((f) => f.name).join(", ")}
                </span>
              </div>
            ) : (
              t("files.empty")
            )}
          </div>
        </div>
        <input
          type="file"
          name="files"
          multiple
          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
          style={{ display: "none" }}
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        {clientFileError && (
          <div
            role="alert"
            style={{
              color: "#a33424",
              fontSize: ".82rem",
              fontWeight: 700,
              marginTop: "6px",
            }}
          >
            {clientFileError}
          </div>
        )}
        <div className="hint">{t("files.hint")}</div>
      </div>

      {/* Cloudflare Turnstile widget */}
      <TurnstileWidget
        onToken={handleTurnstileToken}
        onExpire={handleTurnstileExpire}
        widgetRef={turnstileWidgetId}
      />

      <div className="hint" style={{ marginBottom: "14px" }}>
        {t("protection")}
      </div>

      {/* Server-side error message */}
      {showError && (
        <div
          role="alert"
          aria-live="assertive"
          style={{
            color: "#a33424",
            fontSize: ".9rem",
            fontWeight: 700,
            marginBottom: "12px",
          }}
        >
          {tRoot(state.messageKey as Parameters<typeof tRoot>[0])}
        </div>
      )}

      <button
        type="submit"
        className="btn btn-primary btn-arrow"
        disabled={isPending}
        style={{ display: showSuccess ? "none" : "" }}
      >
        {isPending ? "…" : t("submit")}{" "}
        {!isPending && (
          <span className="circ">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M7 17L17 7M17 7H8M17 7v9" />
            </svg>
          </span>
        )}
      </button>

      <div className={`form-ok ${showSuccess ? "show" : ""}`} id="formOk">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M5 12l5 5L20 7" />
        </svg>{" "}
        {t("success")}
      </div>
    </form>
  );
}
