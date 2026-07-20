"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";

export default function DashboardNavLink() {
  const t = useTranslations();
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setHasSession(true);
      }
    };
    checkSession();
  }, []);

  if (!hasSession) return null;

  return (
    <Link href="/admin" className="btn btn-ghost btn-sm dashboard-link" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
      {t("Nav.dashboard")}
    </Link>
  );
}
