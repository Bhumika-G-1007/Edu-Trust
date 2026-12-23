"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, ArrowRight, BookOpen, Layers, Clock, Trash2 } from "lucide-react";
import type { Document } from "@/data/mockData";

interface DocumentCardProps {
  document: Document;
  onClick?: (doc: Document) => void;
  onPreview?: (doc: Document) => void;
  onDelete?: (doc: Document) => void;
  variant?: "list" | "grid";
}

export default function DocumentCard({
  document,
  onClick,
  onPreview,
  onDelete,
  variant = "list",
}: DocumentCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  if (variant === "grid") {
    return (
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="p-4.5 rounded-2xl border transition-all duration-200 select-none flex flex-col justify-between"
        style={{
          backgroundColor: "var(--surface-primary)",
          borderColor: isHovered ? "var(--brand-olive)" : "var(--surface-border)",
          boxShadow: isHovered ? "var(--shadow-md)" : "var(--shadow-sm)",
        }}
      >
        <div>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm"
              style={{
                backgroundColor: "var(--brand-olive-subtle)",
                color: "var(--brand-olive)",
              }}
            >
              <FileText className="w-5 h-5" />
            </div>

            <span
              className="text-[10px] font-mono px-2 py-0.5 rounded-full border truncate"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--surface-border)",
                color: "var(--text-secondary)",
              }}
            >
              {document.subject}
            </span>
          </div>

          <h3
            className="text-xs font-semibold leading-snug line-clamp-1 mb-1"
            style={{ color: "var(--text-primary)" }}
          >
            {document.name}
          </h3>

          <div
            className="flex items-center gap-3 text-[11px] mb-4"
            style={{ color: "var(--text-secondary)" }}
          >
            <span>{document.pages} pages</span>
            <span>·</span>
            <span>{document.size}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-3 border-t" style={{ borderColor: "var(--surface-border)" }}>
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(`Delete "${document.name}" and remove its vectors?`)) {
                  onDelete(document);
                }
              }}
              title="Delete Document"
              className="p-1.5 rounded-lg border text-xs text-red-500/80 hover:text-red-600 hover:bg-red-500/10 transition-colors cursor-pointer"
              style={{ borderColor: "var(--surface-border)" }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          {onPreview && (
            <button
              onClick={() => onPreview(document)}
              className="flex-1 py-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              style={{
                borderColor: "var(--surface-border)",
                color: "var(--text-secondary)",
              }}
            >
              Inspect
            </button>
          )}

          <button
            onClick={() => onClick?.(document)}
            className="flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: "var(--brand-olive)",
              color: "#FFFFFF",
            }}
          >
            <span>Study Chat</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  // list variant
  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex items-center gap-3.5 px-4 py-3 rounded-xl border transition-all duration-150 select-none group"
      style={{
        backgroundColor: "var(--surface-primary)",
        borderColor: isHovered ? "var(--brand-olive)" : "var(--surface-border)",
        boxShadow: isHovered ? "var(--shadow-sm)" : "none",
      }}
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{
          backgroundColor: "var(--surface-secondary)",
          color: "var(--brand-olive)",
        }}
      >
        <FileText className="w-4.5 h-4.5" />
      </div>

      <div className="flex-1 min-w-0">
        <p
          className="text-xs font-semibold truncate transition-colors"
          style={{ color: "var(--text-primary)" }}
        >
          {document.name}
        </p>
        <p
          className="text-[11px] truncate flex items-center gap-2"
          style={{ color: "var(--text-secondary)" }}
        >
          <span>{document.subject}</span>
          <span>·</span>
          <span>{document.pages} pages</span>
          <span>·</span>
          <span>{document.size}</span>
          <span>·</span>
          <span>Uploaded {document.uploadedAt}</span>
        </p>
      </div>

      <div className="flex items-center gap-2">
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm(`Delete "${document.name}" and remove its vectors?`)) {
                onDelete(document);
              }
            }}
            title="Delete Document"
            className="p-1.5 rounded-lg border text-xs text-red-500/80 hover:text-red-600 hover:bg-red-500/10 transition-colors cursor-pointer"
            style={{ borderColor: "var(--surface-border)" }}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        {onPreview && (
          <button
            onClick={() => onPreview(document)}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            style={{
              borderColor: "var(--surface-border)",
              color: "var(--text-secondary)",
            }}
          >
            <span>Read PDF</span>
          </button>
        )}

        <button
          onClick={() => onClick?.(document)}
          className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer"
          style={{
            backgroundColor: "var(--brand-olive)",
            color: "#FFFFFF",
          }}
        >
          <span>Study</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
