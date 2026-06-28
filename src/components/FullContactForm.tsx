"use client";

import { useEffect, useState, useRef } from "react";
import { useTranslations } from "next-intl";

export function FullContactForm() {
  const t = useTranslations("Contact.form");
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: boolean }>({});
  const [fileCount, setFileCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const form = document.getElementById("contactForm");
    if (form) {
      ["utm_source", "utm_medium", "utm_campaign"].forEach((k) => {
        const h = form.querySelector(`[name="${k}"]`) as HTMLInputElement | null;
        if (h) h.value = params.get(k) || "";
      });
      const ref = form.querySelector('[name="referrer"]') as HTMLInputElement | null;
      if (ref) ref.value = document.referrer || "direct";
    }
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    const hp = form.elements.namedItem("company_url") as HTMLInputElement;
    if (hp && hp.value) return;

    let ok = true;
    const newErrors: { [key: string]: boolean } = {};

    const name = form.elements.namedItem("name") as HTMLInputElement;
    if (!name.value.trim()) { ok = false; newErrors.name = true; }

    const email = form.elements.namedItem("email") as HTMLInputElement;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { ok = false; newErrors.email = true; }

    const service = form.elements.namedItem("service") as HTMLSelectElement;
    if (service.value === "") { ok = false; newErrors.service = true; }

    const message = form.elements.namedItem("message") as HTMLTextAreaElement;
    if (!message.value.trim()) { ok = false; newErrors.message = true; }

    setErrors(newErrors);

    if (ok) {
      setIsSubmitting(true);
      setShowSuccess(true);
      form.reset();
      setFileCount(0);

      setTimeout(() => {
        setIsSubmitting(false);
        setShowSuccess(false);
      }, 6000);
    }
  };

  const handleInput = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: false }));
    }
  };

  const handleFileDropClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileCount(e.target.files?.length || 0);
  };

  return (
    <form className="form reveal d2" id="contactForm" noValidate onSubmit={handleSubmit}>
      <div className="honeypot">
        <label>
          {t("honeypot")}
          <input type="text" name="company_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="utm_source" />
      <input type="hidden" name="utm_medium" />
      <input type="hidden" name="utm_campaign" />
      <input type="hidden" name="referrer" />

      <div className="form-row">
        <div className={`field ${errors.name ? "err" : ""}`}>
          <label>{t("labels.name")} <span className="req">*</span></label>
          <input type="text" name="name" data-required placeholder={t("placeholders.name")} onInput={() => handleInput("name")} />
          <div className="msg">{t("errors.name")}</div>
        </div>
        <div className={`field ${errors.email ? "err" : ""}`}>
          <label>{t("labels.email")} <span className="req">*</span></label>
          <input type="email" name="email" data-required placeholder={t("placeholders.email")} onInput={() => handleInput("email")} />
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
        <div className={`field ${errors.service ? "err" : ""}`}>
          <label>{t("labels.service")} <span className="req">*</span></label>
          <select name="service" data-required defaultValue="" onInput={() => handleInput("service")}>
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
      <div className={`field ${errors.message ? "err" : ""}`}>
        <label>{t("labels.message")} <span className="req">*</span></label>
        <textarea name="message" data-required placeholder={t("placeholders.message")} onInput={() => handleInput("message")}></textarea>
        <div className="msg">{t("errors.message")}</div>
      </div>
      <div className="field">
        <label>{t("labels.links")}</label>
        <input type="url" name="links" placeholder={t("placeholders.links")} />
      </div>
      <div className="field">
        <label>{t("labels.attachments")}</label>
        <div className="file-drop" onClick={handleFileDropClick} style={{ cursor: "pointer" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 16V4M7 9l5-5 5 5" />
            <path d="M5 16v3a2 2 0 002 2h10a2 2 0 002-2v-3" />
          </svg>
          <div className="fd-text">
            {fileCount > 0 ? t("files.selected", { count: fileCount }) : t("files.empty")}
          </div>
        </div>
        <input
          type="file"
          name="files"
          multiple
          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,.zip"
          style={{ display: "none" }}
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <div className="hint">{t("files.hint")}</div>
      </div>
      
      <div className="hint" style={{ marginBottom: "14px" }}>
        {t.rich("recaptcha", { placeholder: (chunks) => <span style={{ opacity: 0.7 }}>{chunks}</span> })}
      </div>
      
      <button type="submit" className="btn btn-primary btn-arrow" style={{ display: isSubmitting ? "none" : "" }}>
        {t("submit")}{" "}
        <span className="circ">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M7 17L17 7M17 7H8M17 7v9" />
          </svg>
        </span>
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
