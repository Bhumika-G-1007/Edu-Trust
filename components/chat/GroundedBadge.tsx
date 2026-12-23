"use client";

import { CheckCircle2, ShieldCheck } from "lucide-react";

interface GroundedBadgeProps {
  confidence?: string;
  compact?: boolean;
}

export default function GroundedBadge({
  confidence = "94%",
  compact = false,
}: GroundedBadgeProps) {
  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border"
        style={{
          backgroundColor: "var(--status-verified-bg)",
          color: "var(--status-verified)",
          borderColor: "var(--status-verified-border)",
        }}
      >
        <CheckCircle2 className="w-3 h-3" />
        <span>Confirmed · {confidence}</span>
      </span>
    );
  }

  return (
    <div
      className="flex items-center justify-between p-2.5 px-3.5 rounded-xl border mt-2.5 text-xs transition-colors"
      style={{
        backgroundColor: "var(--status-verified-bg)",
        borderColor: "var(--status-verified-border)",
        color: "var(--status-verified)",
      }}
    >
      <div className="flex items-center gap-2">
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
          style={{
            backgroundColor: "var(--status-verified)",
            color: "#FFFFFF",
          }}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
        </div>
        <div>
          <span className="font-semibold">Confirmed in your material</span>
          <span className="text-[11px] ml-2 opacity-90 hidden sm:inline">
            Directly supported by course syllabus text
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold">
        <span>Confidence</span>
        <span
          className="px-1.5 py-0.5 rounded border"
          style={{
            backgroundColor: "var(--surface-primary)",
            borderColor: "var(--status-verified-border)",
          }}
        >
          {confidence}
        </span>
      </div>
    </div>
  );
}
