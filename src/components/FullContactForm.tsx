"use client";

import { useEffect, useState, useRef } from "react";

export function FullContactForm() {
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
          Leave this field blank
          <input type="text" name="company_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="utm_source" />
      <input type="hidden" name="utm_medium" />
      <input type="hidden" name="utm_campaign" />
      <input type="hidden" name="referrer" />

      <div className="form-row">
        <div className={`field ${errors.name ? "err" : ""}`}>
          <label>Name <span className="req">*</span></label>
          <input type="text" name="name" data-required placeholder="Jane Doe" onInput={() => handleInput("name")} />
          <div className="msg">Please enter your name.</div>
        </div>
        <div className={`field ${errors.email ? "err" : ""}`}>
          <label>Email <span className="req">*</span></label>
          <input type="email" name="email" data-required placeholder="jane@brand.com" onInput={() => handleInput("email")} />
          <div className="msg">Enter a valid email.</div>
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label>Phone</label>
          <input type="tel" name="phone" placeholder="+1 (000) 000-0000" />
        </div>
        <div className="field">
          <label>Company</label>
          <input type="text" name="company" placeholder="Your company" />
        </div>
      </div>
      <div className="form-row">
        <div className={`field ${errors.service ? "err" : ""}`}>
          <label>Service <span className="req">*</span></label>
          <select name="service" data-required defaultValue="" onInput={() => handleInput("service")}>
            <option value="" disabled>Select…</option>
            <option value="App Design">App Design</option>
            <option value="Web Design">Web Design</option>
            <option value="Social Media Management">Social Media Management</option>
            <option value="Marketing Strategy">Marketing Strategy</option>
            <option value="Branding">Branding</option>
            <option value="UI/UX Design">UI/UX Design</option>
            <option value="Landing Page">Landing Page</option>
            <option value="E-commerce">E-commerce</option>
            <option value="Website Redesign">Website Redesign</option>
            <option value="Graphic Design">Graphic Design</option>
            <option value="Full Brand Package">Full Brand Package</option>
          </select>
          <div className="msg">Please choose a service.</div>
        </div>
        <div className="field">
          <label>Budget range</label>
          <select name="budget" defaultValue="">
            <option value="" disabled>Select…</option>
            <option value="Under $3k">Under $3k</option>
            <option value="$3k – $7k">$3k – $7k</option>
            <option value="$7k – $15k">$7k – $15k</option>
            <option value="$15k – $30k">$15k – $30k</option>
            <option value="$30k+">$30k+</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label>Timeline</label>
        <select name="timeline" defaultValue="">
          <option value="" disabled>Select…</option>
          <option value="ASAP">ASAP</option>
          <option value="Within 1 month">Within 1 month</option>
          <option value="1–3 months">1–3 months</option>
          <option value="3+ months">3+ months</option>
          <option value="Just exploring">Just exploring</option>
        </select>
      </div>
      <div className={`field ${errors.message ? "err" : ""}`}>
        <label>Project description <span className="req">*</span></label>
        <textarea name="message" data-required placeholder="Tell us about your project, goals and any context that helps…" onInput={() => handleInput("message")}></textarea>
        <div className="msg">Tell us a bit about your project.</div>
      </div>
      <div className="field">
        <label>Reference links</label>
        <input type="url" name="links" placeholder="Behance, a site you like, your current site…" />
      </div>
      <div className="field">
        <label>Attachments</label>
        <div className="file-drop" onClick={handleFileDropClick} style={{ cursor: "pointer" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 16V4M7 9l5-5 5 5" />
            <path d="M5 16v3a2 2 0 002 2h10a2 2 0 002-2v-3" />
          </svg>
          <div className="fd-text">
            {fileCount > 0 ? `${fileCount} file(s) selected` : "Click to upload or drag files here"}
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
        <div className="hint">Allowed: PDF, DOC, DOCX, PNG, JPG, WebP, ZIP · Max 10MB per file · Files are scanned for security.</div>
      </div>
      
      <div className="hint" style={{ marginBottom: "14px" }}>
        Protected by reCAPTCHA &amp; honeypot. <span style={{ opacity: 0.7 }}>[ reCAPTCHA widget placeholder ]</span>
      </div>
      
      <button type="submit" className="btn btn-primary btn-arrow" style={{ display: isSubmitting ? "none" : "" }}>
        Send &amp; Book a Call{" "}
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
        Thanks! We&apos;ve received your request and will reply within one business day.
      </div>
    </form>
  );
}
