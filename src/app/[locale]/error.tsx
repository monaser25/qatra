"use client";

import { useEffect } from "react";

import { Link } from "@/i18n/navigation";

export default function Error({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="err-page">
      <div>
        <div className="code">
          5<span className="or">0</span>0
        </div>
        <h1>Something went wrong on our end.</h1>
        <p>
          We hit an unexpected error. Our team has been notified — please try
          again in a moment, or head back home.
        </p>
        <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn btn-primary btn-arrow">
            Back to Home{" "}
            <span className="circ">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M7 17L17 7M17 7H8M17 7v9" />
              </svg>
            </span>
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}

