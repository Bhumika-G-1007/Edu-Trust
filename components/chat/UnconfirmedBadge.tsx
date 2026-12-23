"use client";

import { AlertTriangle, HelpCircle } from "lucide-react";

interface UnconfirmedBadgeProps {
  note?: string;
  compact?: boolean;
}

export default function UnconfirmedBadge({
  note,
  compact = false,
}: UnconfirmedBadgeProps) {
  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border"
        style={{
          backgroundColor: "var(--status-unconfirmed-bg)",
          color: "var(--status-unconfirmed)",
          borderColor: "var(--status-unconfirmed-border)",
        }}
      >
        <AlertTriangle className="w-3 h-3" />
        <span>Not Confirmed</span>
      </span>
    );
  }

  return (
    <div
      className="p-3 rounded-xl border mt-2.5 text-xs transition-colors"
      style={{
        backgroundColor: "var(--status-unconfirmed-bg)",
        borderColor: "var(--status-unconfirmed-border)",
        color: "var(--status-unconfirmed)",
      }}
    >
      <div className="flex items-start gap-2.5">
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{
            backgroundColor: "var(--status-unconfirmed)",
            color: "#FFFFFF",
          }}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold">Not Confirmed in Course Material</span>
            <span
              className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded border"
              style={{
                backgroundColor: "var(--surface-primary)",
                borderColor: "var(--status-unconfirmed-border)",
              }}
            >
              Verify Before Studying
            </span>
          </div>

          <p className="text-[11px] mt-1 leading-relaxed opacity-95">
            {note ||
              "This response cannot be directly proven from your uploaded notes. Cross-reference textbook chapters before relying on this for exams."}
          </p>
        </div>
      </div>
    </div>
  );
}
