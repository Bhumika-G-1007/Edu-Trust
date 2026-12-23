"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Eye,
} from "lucide-react";
import type { VerificationItem } from "@/data/mockData";

interface VerificationCardProps {
  item: VerificationItem;
  isSelected?: boolean;
  onSelect?: (item: VerificationItem) => void;
  onVerify?: (id: string) => void;
  onExclude?: (id: string) => void;
}

export default function VerificationCard({
  item,
  isSelected = false,
  onSelect,
  onVerify,
  onExclude,
}: VerificationCardProps) {
  const isVerified = item.status === "verified";

  return (
    <div
      onClick={() => onSelect?.(item)}
      className="p-4 rounded-2xl border transition-all duration-150 cursor-pointer select-none text-xs"
      style={{
        backgroundColor: isSelected ? "var(--surface-secondary)" : "var(--surface-primary)",
        borderColor: isSelected ? "var(--brand-olive)" : "var(--surface-border)",
        boxShadow: isSelected ? "var(--shadow-md)" : "var(--shadow-sm)",
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <span
          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
            isVerified ? "badge-verified" : "badge-unconfirmed"
          }`}
        >
          {isVerified ? "VERIFIED" : "NEEDS REVIEW"}
        </span>
        <span className="text-[10px] font-mono" style={{ color: "var(--text-muted)" }}>
          {item.askedAt}
        </span>
      </div>

      <h4
        className="font-semibold text-xs leading-snug line-clamp-2 mb-1.5"
        style={{ color: "var(--text-primary)" }}
      >
        {item.question}
      </h4>

      <p
        className="line-clamp-2 leading-relaxed text-[11px] mb-3"
        style={{ color: "var(--text-secondary)" }}
      >
        {item.answer}
      </p>

      <div
        className="flex items-center justify-between pt-2 border-t text-[10px]"
        style={{
          borderColor: "var(--surface-border)",
          color: "var(--text-muted)",
        }}
      >
        <span className="truncate max-w-[170px] flex items-center gap-1">
          <FileText className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{item.documentName}</span>
        </span>

        <span className="font-semibold flex items-center gap-0.5" style={{ color: "var(--brand-olive)" }}>
          <span>Inspect</span>
          <ChevronRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
}
