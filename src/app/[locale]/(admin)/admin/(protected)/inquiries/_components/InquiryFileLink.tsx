"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { getInquiryFileUrl } from "@/lib/inquiries/actions";

type FileProps = {
  file: {
    id: string;
    original_filename: string;
    mime_type: string;
    size_bytes: number;
  };
};

export function InquiryFileLink({ file }: FileProps) {
  const t = useTranslations("Admin.inquiries.detail");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDownload = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await getInquiryFileUrl(file.id);
      if ("error" in res) {
        setErrorMsg(t("signedUrlError"));
      } else {
        window.open(res.url, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(t("signedUrlError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
        <span style={{ color: "var(--ink)", fontWeight: 500 }}>
          {file.original_filename}
        </span>
        <span style={{ color: "var(--slate-2)", fontSize: ".82rem" }}>
          ({formatSize(file.size_bytes)})
        </span>
        <button
          onClick={handleDownload}
          disabled={loading}
          style={{
            background: "none",
            border: "none",
            color: "var(--orange-text)",
            cursor: loading ? "wait" : "pointer",
            fontWeight: 700,
            textDecoration: "underline",
            fontSize: ".875rem",
            padding: 0,
          }}
        >
          {loading ? "..." : t("download")}
        </button>
      </div>
      {errorMsg && (
        <span style={{ color: "#a33424", fontSize: ".8rem" }}>
          {errorMsg}
        </span>
      )}
    </div>
  );
}
