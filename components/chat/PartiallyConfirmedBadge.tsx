"use client";

import { HelpCircle, AlertCircle } from "lucide-react";

interface PartiallyConfirmedBadgeProps {
  note?: string;
  compact?: boolean;
}

export default function PartiallyConfirmedBadge({
  note,
  compact = false,
}: PartiallyConfirmedBadgeProps) {
  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border"
        style={{
          backgroundColor: "rgba(180, 135, 69, 0.12)",
          color: "var(--brand-gold, #A9A66A)",
          borderColor: "rgba(180, 135, 69, 0.3)",
        }}
      >
        <HelpCircle className="w-3 h-3" />
        <span>Partially Confirmed</span>
      </span>
    );
  }

  return (
    <div
      className="p-3 rounded-xl border mt-2.5 text-xs transition-colors"
      style={{
        backgroundColor: "rgba(180, 135, 69, 0.10)",
        borderColor: "rgba(180, 135, 69, 0.28)",
        color: "var(--text-primary)",
      }}
    >
      <div className="flex items-start gap-2.5">
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{
            backgroundColor: "#B48745",
            color: "#FFFFFF",
          }}
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold" style={{ color: "#B48745" }}>
              Partially Confirmed in Notes
            </span>
            <span
              className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded border"
              style={{
                backgroundColor: "var(--surface-primary)",
                borderColor: "rgba(180, 135, 69, 0.3)",
                color: "#B48745",
              }}
            >
              Partial Match
            </span>
          </div>

          <p className="text-[11px] mt-1 leading-relaxed opacity-95" style={{ color: "var(--text-secondary)" }}>
            {note ||
              "This response is partially grounded in your uploaded material, but some details may be missing or outside the syllabus scope."}
          </p>
        </div>
      </div>
    </div>
  );
}
