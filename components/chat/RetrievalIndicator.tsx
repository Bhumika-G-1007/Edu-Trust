"use client";

import { motion } from "framer-motion";
import { SearchCode, Sparkles, ShieldCheck, Database } from "lucide-react";

interface RetrievalIndicatorProps {
  documentName?: string;
}

export default function RetrievalIndicator({
  documentName = "Data Mining Unit 1.pdf",
}: RetrievalIndicatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="p-4 rounded-2xl border mb-5 max-w-md"
      style={{
        backgroundColor: "var(--surface-primary)",
        borderColor: "var(--surface-border)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-3 pb-2 border-b" style={{ borderColor: "var(--surface-border)" }}>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
            Searching Course Material…
          </span>
        </div>
        <span className="text-[10px] font-mono" style={{ color: "var(--text-muted)" }}>
          LOCAL HNSW
        </span>
      </div>

      {/* Converging 3-chunk preview */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          { chunk: "Chunk #07", metric: "Cosine 0.94", tag: "Exact" },
          { chunk: "Chunk #12", metric: "Cosine 0.89", tag: "Context" },
          { chunk: "Chunk #22", metric: "Cosine 0.81", tag: "Related" },
        ].map((item, i) => (
          <div
            key={i}
            className="p-2 rounded-xl border text-center"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--surface-border)",
            }}
          >
            <p className="text-[10px] font-semibold font-mono" style={{ color: "var(--text-primary)" }}>
              {item.chunk}
            </p>
            <p className="text-[9px] font-mono mt-0.5" style={{ color: "var(--status-verified)" }}>
              {item.metric}
            </p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-2 py-1 text-[11px]" style={{ color: "var(--brand-olive)" }}>
        <ShieldCheck className="w-3.5 h-3.5" />
        <span className="font-medium">Evaluating textbook grounding against {documentName}</span>
      </div>
    </motion.div>
  );
}
