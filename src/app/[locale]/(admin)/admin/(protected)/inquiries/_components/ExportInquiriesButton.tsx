"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { exportInquiriesCsv } from "@/lib/inquiries/actions";

export function ExportInquiriesButton() {
  const t = useTranslations("Admin.inquiries");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await exportInquiriesCsv();
      if (!res.ok) {
        setError(t("export.error"));
      } else {
        const blob = new Blob([res.csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = res.filename;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch {
      setError(t("export.error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
      {error && <span style={{ color: "var(--orange-text)", fontSize: ".85rem" }}>{error}</span>}
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={handleExport}
        disabled={loading}
      >
        {loading ? t("export.exporting") : t("export.button")}
      </button>
    </div>
  );
}
