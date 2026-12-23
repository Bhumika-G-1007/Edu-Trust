"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  ShieldCheck,
  FileText,
  Copy,
  Check,
  BookOpen,
} from "lucide-react";
import type { Citation } from "@/data/mockData";

interface SourcePanelProps {
  citation: Citation | null;
  onClose: () => void;
  onOpenDocViewer?: (documentId: string, page: number) => void;
}

export default function SourcePanel({
  citation,
  onClose,
  onOpenDocViewer,
}: SourcePanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCitation = () => {
    if (!citation) return;
    const text = `"${citation.excerpt}" — ${citation.documentName}, Page ${citation.page}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <AnimatePresence>
      {citation && (
        <div className="fixed inset-0 z-50 flex justify-end" style={{ pointerEvents: "all" }}>
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Slide-in Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="relative w-full max-w-md h-full flex flex-col z-10 border-l shadow-2xl overflow-hidden"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--surface-border)",
              color: "var(--text-primary)",
            }}
          >
            {/* Header */}
            <div
              className="p-5 flex items-center justify-between border-b flex-shrink-0"
              style={{ borderColor: "var(--surface-border)" }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: "var(--status-verified-bg)",
                    color: "var(--status-verified)",
                  }}
                >
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider">
                    Source Evidence
                  </h3>
                  <p className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
                    Verified Against Your Notes
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Document reference */}
              <div
                className="flex items-center gap-3 p-3.5 rounded-xl border"
                style={{
                  backgroundColor: "var(--surface-secondary)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    backgroundColor: "var(--brand-olive-subtle)",
                    color: "var(--brand-olive)",
                  }}
                >
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                    {citation.documentName}
                  </p>
                  <p className="text-[11px] font-mono mt-0.5" style={{ color: "var(--brand-olive)" }}>
                    Page {citation.page} · Grounded Source
                  </p>
                </div>
              </div>

              {/* Excerpt */}
              <div>
                <p
                  className="text-[10px] font-semibold uppercase tracking-wider mb-2"
                  style={{ color: "var(--text-muted)", letterSpacing: "0.05em" }}
                >
                  Verified Passage — Page {citation.page}
                </p>
                <div
                  className="p-4 rounded-xl border text-xs leading-relaxed"
                  style={{
                    backgroundColor: "var(--surface-secondary)",
                    borderColor: "var(--surface-border)",
                    borderLeft: "4px solid var(--status-verified)",
                  }}
                >
                  <p className="italic" style={{ color: "var(--text-primary)" }}>
                    &ldquo;{citation.excerpt}&rdquo;
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div
              className="p-4 border-t flex items-center gap-2 flex-shrink-0"
              style={{
                backgroundColor: "var(--surface-primary)",
                borderColor: "var(--surface-border)",
              }}
            >
              <button
                onClick={handleCopyCitation}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                style={{
                  borderColor: "var(--surface-border)",
                  color: "var(--text-primary)",
                }}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-500">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Citation</span>
                  </>
                )}
              </button>

              {onOpenDocViewer && (
                <button
                  onClick={() => onOpenDocViewer(citation.documentId, citation.page)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                  style={{
                    backgroundColor: "var(--brand-olive)",
                    color: "#FFFFFF",
                  }}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Open PDF Page</span>
                </button>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
