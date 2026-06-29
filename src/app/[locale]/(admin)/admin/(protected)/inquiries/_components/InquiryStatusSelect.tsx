"use client";

import { useActionState, startTransition } from "react";
import { updateInquiryStatus, type UpdateStatusState } from "@/lib/inquiries/actions";
import type { Database } from "@/lib/supabase/database.types";

type InquiryStatus = Database["public"]["Enums"]["inquiry_status"];

const STATUSES: InquiryStatus[] = [
  "new",
  "replied",
  "qualified",
  "in-progress",
  "rejected",
  "converted",
];

type Props = {
  inquiryId: string;
  currentStatus: InquiryStatus;
  labels: Record<InquiryStatus, string>;
  updateLabel: string;
};

const idleState: UpdateStatusState = { status: "idle", messageKey: null };

export function InquiryStatusSelect({
  inquiryId,
  currentStatus,
  labels,
  updateLabel,
}: Props) {
  const [state, , isPending] = useActionState<UpdateStatusState, string>(
    async (_prev: UpdateStatusState, newStatus: string) => {
      return await updateInquiryStatus(inquiryId, newStatus as InquiryStatus);
    },
    idleState,
  );

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as InquiryStatus;
    startTransition(async () => {
      await updateInquiryStatus(inquiryId, newStatus);
    });
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      <select
        defaultValue={currentStatus}
        onChange={handleChange}
        disabled={isPending}
        aria-label={updateLabel}
        style={{
          border: "1.5px solid var(--line)",
          borderRadius: "var(--r-sm)",
          background: "var(--white)",
          color: "var(--ink)",
          font: "inherit",
          fontSize: ".82rem",
          fontWeight: 700,
          padding: "6px 10px",
          cursor: isPending ? "wait" : "pointer",
        }}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {labels[s]}
          </option>
        ))}
      </select>
      {isPending && (
        <span style={{ color: "var(--slate-2)", fontSize: ".8rem" }}>…</span>
      )}
      {state.status === "error" && (
        <span style={{ color: "#a33424", fontSize: ".8rem" }}>!</span>
      )}
    </div>
  );
}
