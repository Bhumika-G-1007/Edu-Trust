"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  FileText,
  Search,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  MessageSquare,
  ExternalLink,
  Layers,
  Clock,
  CheckCircle2,
  Download,
  Loader2,
} from "lucide-react";
import type { Document } from "@/data/mockData";
import { getDocumentPages, getDocumentFileUrl, type DocumentPagesOut } from "@/lib/api";

interface DocumentViewerModalProps {
  document: Document | null;
  initialPage?: number;
  onClose: () => void;
  onAskQuestion?: (doc: Document) => void;
}

export default function DocumentViewerModal({
  document,
  initialPage = 1,
  onClose,
  onAskQuestion,
}: DocumentViewerModalProps) {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"pdf" | "text">("pdf");
  const [pagesData, setPagesData] = useState<DocumentPagesOut | null>(null);
  const [isLoadingPages, setIsLoadingPages] = useState(false);

  useEffect(() => {
    if (document) {
      setCurrentPage(initialPage || 1);
      setIsLoadingPages(true);
      getDocumentPages(document.id)
        .then((res) => {
          setPagesData(res);
        })
        .catch(() => {
          setPagesData(null);
        })
        .finally(() => {
          setIsLoadingPages(false);
        });
    }
  }, [document?.id, initialPage]);

  if (!document) return null;

  const totalPages = pagesData?.total_pages || document.pages || 1;
  const pdfFileUrl = getDocumentFileUrl(document.id);

  const currentPageItem = pagesData?.pages?.find((p) => p.page === currentPage);
  const currentPageText = currentPageItem?.text || "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm transition-all duration-200">
      <div
        className="w-full max-w-6xl h-[92vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden transition-colors duration-200"
        style={{
          backgroundColor: "var(--surface-primary)",
          borderColor: "var(--surface-border)",
          color: "var(--text-primary)",
        }}
      >
        {/* Top Control Toolbar */}
        <div
          className="p-3.5 px-6 border-b flex items-center justify-between flex-shrink-0"
          style={{ borderColor: "var(--surface-border)" }}
        >
          {/* Left: Document Info */}
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: "var(--brand-olive-subtle)",
                color: "var(--brand-olive)",
              }}
            >
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-semibold truncate max-w-xs sm:max-w-md">
                {document.name}
              </h2>
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {document.subject} · {totalPages} pages · {document.size}
              </p>
            </div>
          </div>

          {/* Center: View Mode Toggle & Pagination */}
          <div className="flex items-center gap-3">
            <div
              className="flex items-center p-1 rounded-xl border text-xs"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--surface-border)",
              }}
            >
              <button
                onClick={() => setViewMode("pdf")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "pdf"
                    ? "bg-[var(--brand-olive)] text-white shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                PDF View
              </button>
              <button
                onClick={() => setViewMode("text")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "text"
                    ? "bg-[var(--brand-olive)] text-white shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Extracted Text
              </button>
            </div>

            {viewMode === "text" && (
              <div
                className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded-xl border text-xs"
                style={{
                  backgroundColor: "var(--surface-secondary)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <span className="font-mono text-xs font-semibold px-1">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Right: Actions & Close */}
          <div className="flex items-center gap-2">
            <a
              href={pdfFileUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              style={{
                borderColor: "var(--surface-border)",
                color: "var(--text-secondary)",
              }}
              title="Open PDF in new tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open in Tab</span>
            </a>

            <button
              onClick={() => onAskQuestion?.(document)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
              style={{
                backgroundColor: "var(--brand-olive)",
                color: "#FFFFFF",
              }}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask from PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              style={{ color: "var(--text-muted)" }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Body */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Main Document Content Canvas */}
          <div
            className="flex-1 overflow-y-auto p-4 md:p-6 flex justify-center items-stretch"
            style={{ backgroundColor: "var(--bg-app)" }}
          >
            {viewMode === "pdf" ? (
              <div className="w-full h-full rounded-xl overflow-hidden border shadow-sm" style={{ borderColor: "var(--surface-border)" }}>
                <iframe
                  src={`${pdfFileUrl}#page=${currentPage}`}
                  title={document.name}
                  className="w-full h-full border-0"
                />
              </div>
            ) : (
              <div
                className="w-full max-w-3xl min-h-[500px] p-6 md:p-10 rounded-xl border shadow-md flex flex-col justify-between"
                style={{
                  backgroundColor: "var(--surface-primary)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <div>
                  <div
                    className="flex items-center justify-between pb-3 mb-5 border-b text-[11px] font-mono"
                    style={{
                      borderColor: "var(--surface-border)",
                      color: "var(--text-muted)",
                    }}
                  >
                    <span>{document.name}</span>
                    <span>PAGE {currentPage} OF {totalPages}</span>
                  </div>

                  {isLoadingPages ? (
                    <div className="py-20 flex flex-col items-center justify-center text-center">
                      <Loader2 className="w-6 h-6 animate-spin mb-2" style={{ color: "var(--brand-olive)" }} />
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        Loading document pages...
                      </p>
                    </div>
                  ) : currentPageText ? (
                    <div className="whitespace-pre-wrap text-xs md:text-sm leading-relaxed font-sans" style={{ color: "var(--text-primary)" }}>
                      {currentPageText}
                    </div>
                  ) : (
                    <div className="py-16 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                      No selectable text found on this page.
                    </div>
                  )}
                </div>

                <div
                  className="mt-8 pt-3 border-t flex items-center justify-between text-[10px] font-mono"
                  style={{
                    borderColor: "var(--surface-border)",
                    color: "var(--text-muted)",
                  }}
                >
                  <span>EduTrust Vector-Indexed Document</span>
                  <span>Page {currentPage} of {totalPages}</span>
                </div>
              </div>
            )}
          </div>

          {/* Right: Info & Navigation Panel */}
          <aside
            className="hidden lg:flex flex-col w-72 border-l flex-shrink-0 p-5 space-y-5 overflow-y-auto"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--surface-border)",
            }}
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--brand-olive)" }}>
                Document Details
              </span>
              <h3 className="text-xs font-semibold mt-0.5 truncate" style={{ color: "var(--text-primary)" }}>
                {document.name}
              </h3>
            </div>

            <div
              className="p-3 rounded-xl border space-y-2 text-xs"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--surface-border)",
              }}
            >
              <div className="flex justify-between">
                <span style={{ color: "var(--text-secondary)" }}>Pages</span>
                <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{totalPages}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--text-secondary)" }}>Size</span>
                <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{document.size}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--text-secondary)" }}>Subject</span>
                <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{document.subject}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--text-secondary)" }}>Status</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">Indexed & Ready</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-2 pt-2">
              <button
                onClick={() => onAskQuestion?.(document)}
                className="w-full py-2 px-3 rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
                style={{
                  backgroundColor: "var(--brand-olive)",
                  color: "#FFFFFF",
                }}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Open in Study Chat</span>
              </button>

              <a
                href={pdfFileUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 px-3 rounded-xl border text-xs font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer flex items-center justify-center gap-2"
                style={{
                  borderColor: "var(--surface-border)",
                  color: "var(--text-primary)",
                }}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Original PDF</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
