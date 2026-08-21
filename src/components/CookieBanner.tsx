"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Link } from "@/i18n/navigation";

export function CookieBanner() {
  const t = useTranslations("Cookie");
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("qatra_cookie")) {
      const timer = setTimeout(() => setShow(true), 900);
      return () => clearTimeout(timer);
    }
  }, []);

  const close = (val: string) => {
    localStorage.setItem("qatra_cookie", val);
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="cookie show" id="cookieBar">
      <p>
        {t("messagePrefix")} <Link href="/cookies">{t("policyLink")}</Link>
        {t("messageSuffix")}
      </p>
      <div className="cbtns">
        <button className="btn btn-ghost btn-sm" id="ckDecline" onClick={() => close("declined")}>
          {t("decline")}
        </button>
        <button className="btn btn-primary btn-sm" id="ckAccept" onClick={() => close("accepted")}>
          {t("accept")}
        </button>
      </div>
    </div>
  );
}
