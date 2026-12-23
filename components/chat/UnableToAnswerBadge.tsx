"use client";

import { XCircle, FileQuestion } from "lucide-react";

interface UnableToAnswerBadgeProps {
  note?: string;
  compact?: boolean;
}

export default function UnableToAnswerBadge({
  note,
  compact = false,
}: UnableToAnswerBadgeProps) {
  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border"
        style={{
          backgroundColor: "rgba(168, 93, 77, 0.12)",
          color: "#A85D4D",
          borderColor: "rgba(168, 93, 77, 0.3)",
        }}
      >
        <XCircle className="w-3 h-3" />
        <span>Unable to Answer</span>
      </span>
    );
  }

  return (
    <div
      className="p-3 rounded-xl border mt-2.5 text-xs transition-colors"
      style={{
        backgroundColor: "rgba(168, 93, 77, 0.10)",
        borderColor: "rgba(168, 93, 77, 0.28)",
        color: "var(--text-primary)",
      }}
    >
      <div className="flex items-start gap-2.5">
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{
            backgroundColor: "#A85D4D",
            color: "#FFFFFF",
          }}
        >
          <XCircle className="w-3.5 h-3.5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold" style={{ color: "#A85D4D" }}>
              Unable to Answer from Uploaded Material
            </span>
            <span
              className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded border"
              style={{
                backgroundColor: "var(--surface-primary)",
                borderColor: "rgba(168, 93, 77, 0.3)",
                color: "#A85D4D",
              }}
            >
              No Evidence
            </span>
          </div>

          <p className="text-[11px] mt-1 leading-relaxed opacity-95" style={{ color: "var(--text-secondary)" }}>
            {note ||
              "No relevant passages were found in your course material. EduTrust does not fabricate answers when sources are absent."}
          </p>
        </div>
      </div>
    </div>
  );
}
