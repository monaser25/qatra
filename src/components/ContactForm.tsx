"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export function ContactForm() {
  const t = useTranslations("ContactForm");
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: boolean }>({});
  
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
    
    // honeypot
    const hp = form.elements.namedItem("company_url") as HTMLInputElement;
    if (hp && hp.value) return; // bot

    let ok = true;
    const newErrors: { [key: string]: boolean } = {};

    const name = form.elements.namedItem("name") as HTMLInputElement;
    if (!name.value.trim()) {
      ok = false;
      newErrors.name = true;
    }

    const email = form.elements.namedItem("email") as HTMLInputElement;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      ok = false;
      newErrors.email = true;
    }

    const service = form.elements.namedItem("service") as HTMLSelectElement;
    if (service.value === "") {
      ok = false;
      newErrors.service = true;
    }

    const message = form.elements.namedItem("message") as HTMLTextAreaElement;
    if (!message.value.trim()) {
      ok = false;
      newErrors.message = true;
    }

    setErrors(newErrors);

    if (ok) {
      setIsSubmitting(true);
      setShowSuccess(true);
      form.reset();
      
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
          <input type="text" name="name" placeholder={t("placeholders.name")} onInput={() => handleInput('name')} />
          <div className="msg">{t("errors.name")}</div>
        </div>
        <div className={`field ${errors.email ? "err" : ""}`}>
          <label>{t("labels.email")} <span className="req">*</span></label>
          <input type="email" name="email" placeholder={t("placeholders.email")} onInput={() => handleInput('email')} />
          <div className="msg">{t("errors.email")}</div>
        </div>
      </div>
      <div className={`field ${errors.service ? "err" : ""}`}>
        <label>{t("labels.service")} <span className="req">*</span></label>
        <select name="service" onInput={() => handleInput('service')} defaultValue="">
          <option value="" disabled>{t("options.select")}</option>
          <option value="App Design">{t("options.appDesign")}</option>
          <option value="Web Design">{t("options.webDesign")}</option>
          <option value="Social Media Management">{t("options.socialMedia")}</option>
          <option value="Marketing Strategy">{t("options.marketingStrategy")}</option>
          <option value="Branding">{t("options.branding")}</option>
          <option value="Full Brand Package">{t("options.fullBrandPackage")}</option>
        </select>
        <div className="msg">{t("errors.service")}</div>
      </div>
      <div className={`field ${errors.message ? "err" : ""}`}>
        <label>{t("labels.message")} <span className="req">*</span></label>
        <textarea name="message" placeholder={t("placeholders.message")} onInput={() => handleInput('message')}></textarea>
        <div className="msg">{t("errors.message")}</div>
      </div>
      
      <button type="submit" className="btn btn-primary btn-arrow" style={{ display: isSubmitting ? 'none' : '' }}>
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
