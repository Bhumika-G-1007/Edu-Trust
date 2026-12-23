"use client";

import { motion } from "framer-motion";
import { FileText, ArrowUpRight, BookOpen } from "lucide-react";
import type { Citation as CitationType } from "@/data/mockData";

interface CitationProps {
  citation: CitationType;
  onClick?: (citation: CitationType) => void;
}

export default function Citation({ citation, onClick }: CitationProps) {
  return (
    <button
      onClick={() => onClick?.(citation)}
      className="inline-flex items-center gap-2 mt-2.5 text-xs rounded-xl px-3 py-1.5 border transition-all duration-150 cursor-pointer group hover:border-[var(--brand-olive)]"
      style={{
        backgroundColor: "var(--surface-secondary)",
        borderColor: "var(--surface-border)",
        color: "var(--text-primary)",
      }}
      title="Click to inspect source citation in proof panel"
    >
      <div
        className="w-4.5 h-4.5 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{
          backgroundColor: "var(--brand-olive-subtle)",
          color: "var(--brand-olive)",
        }}
      >
        <FileText className="w-3 h-3" />
      </div>

      <span className="font-medium text-xs truncate max-w-[200px] sm:max-w-xs">
        {citation.documentName}
      </span>

      <span
        className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold border"
        style={{
          backgroundColor: "var(--status-verified-bg)",
          color: "var(--status-verified)",
          borderColor: "var(--status-verified-border)",
        }}
      >
        Page {citation.page}
      </span>

      <span
        className="text-[10px] font-semibold hidden sm:inline-block pl-1 border-l flex items-center gap-0.5"
        style={{
          borderColor: "var(--surface-border)",
          color: "var(--brand-olive)",
        }}
      >
        <span>Inspect</span>
        <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
      </span>
    </button>
  );
}
