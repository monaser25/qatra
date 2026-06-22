"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("sanad_cookie")) {
      const timer = setTimeout(() => setShow(true), 900);
      return () => clearTimeout(timer);
    }
  }, []);

  const close = (val: string) => {
    localStorage.setItem("sanad_cookie", val);
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="cookie show" id="cookieBar">
      <p>
        We use cookies to improve your experience and measure traffic. See our{" "}
        <Link href="/cookies">Cookie Policy</Link>.
      </p>
      <div className="cbtns">
        <button className="btn btn-ghost btn-sm" id="ckDecline" onClick={() => close("declined")}>
          Decline
        </button>
        <button className="btn btn-primary btn-sm" id="ckAccept" onClick={() => close("accepted")}>
          Accept
        </button>
      </div>
    </div>
  );
}
