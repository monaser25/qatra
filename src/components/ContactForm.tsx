"use client";

import { useEffect, useState } from "react";

export function ContactForm() {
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
          Leave blank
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
          <input type="text" name="name" placeholder="Jane Doe" onInput={() => handleInput('name')} />
          <div className="msg">Please enter your name.</div>
        </div>
        <div className={`field ${errors.email ? "err" : ""}`}>
          <label>Email <span className="req">*</span></label>
          <input type="email" name="email" placeholder="jane@brand.com" onInput={() => handleInput('email')} />
          <div className="msg">Enter a valid email.</div>
        </div>
      </div>
      <div className={`field ${errors.service ? "err" : ""}`}>
        <label>Service of interest <span className="req">*</span></label>
        <select name="service" onInput={() => handleInput('service')} defaultValue="">
          <option value="" disabled>Select a service…</option>
          <option value="App Design">App Design</option>
          <option value="Web Design">Web Design</option>
          <option value="Social Media Management">Social Media Management</option>
          <option value="Marketing Strategy">Marketing Strategy</option>
          <option value="Branding">Branding</option>
          <option value="Full Brand Package">Full Brand Package</option>
        </select>
        <div className="msg">Please choose a service.</div>
      </div>
      <div className={`field ${errors.message ? "err" : ""}`}>
        <label>Message <span className="req">*</span></label>
        <textarea name="message" placeholder="Tell us a little about your project and timeline…" onInput={() => handleInput('message')}></textarea>
        <div className="msg">Tell us a bit about your project.</div>
      </div>
      
      <button type="submit" className="btn btn-primary btn-arrow" style={{ display: isSubmitting ? 'none' : '' }}>
        Book a Call{" "}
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
        Thanks! We&apos;ll be in touch within one business day.
      </div>
    </form>
  );
}
