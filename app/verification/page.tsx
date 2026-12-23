"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Filter,
  Check,
  X,
  Flag,
  Sparkles,
  BookOpen,
  ArrowRight,
  HelpCircle,
  Clock,
  ExternalLink,
} from "lucide-react";
import TopHeader from "@/components/layout/TopHeader";
import VerificationCard from "@/components/verification/VerificationCard";
import {
  mockVerificationItems,
  mockVerifiedItems,
  type VerificationItem,
} from "@/data/mockData";

type FilterType = "all" | "pending" | "verified";

export default function VerificationPage() {
  const [pendingItems, setPendingItems] = useState<VerificationItem[]>(mockVerificationItems);
  const [verifiedItems, setVerifiedItems] = useState<VerificationItem[]>(mockVerifiedItems);
  const [activeFilter, setActiveFilter] = useState<FilterType>("pending");
  const [selectedItemId, setSelectedItemId] = useState<string>(mockVerificationItems[0]?.id || "");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allItems = [...pendingItems, ...verifiedItems];

  const filteredItems = allItems.filter((it) => {
    if (activeFilter === "pending") return it.status === "unconfirmed";
    if (activeFilter === "verified") return it.status === "verified";
    return true;
  });

  const activeItem =
    allItems.find((i) => i.id === selectedItemId) ||
    filteredItems[0] ||
    allItems[0];

  const handleVerify = (id: string) => {
    const item = pendingItems.find((i) => i.id === id);
    if (!item) return;

    setPendingItems((prev) => prev.filter((i) => i.id !== id));
    setVerifiedItems((prev) => [{ ...item, status: "verified" }, ...prev]);
    showToast(`✓ Question confirmed & added to Verified Study Guide`);
  };

  const handleExclude = (id: string) => {
    setPendingItems((prev) => prev.filter((i) => i.id !== id));
    showToast(`Answer excluded from exam study materials`);
  };

  const handleFlagForTeacher = (id: string) => {
    showToast(`Flagged for instructor review. Added to query escalation list.`);
  };

  // Telemetry counts
  const totalQuestions = pendingItems.length + verifiedItems.length;
  const verifiedCount = verifiedItems.length;
  const groundingRate = totalQuestions > 0 ? Math.round((verifiedCount / totalQuestions) * 100) : 0;

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopHeader
        title="Verification Laboratory"
        subtitle="Side-by-side inspection of unconfirmed answers against source syllabus"
      />

      {/* Floating Notification Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-18 right-8 z-50 px-4 py-2.5 rounded-xl border shadow-lg text-xs font-semibold flex items-center gap-2"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--brand-olive)",
              color: "var(--text-primary)",
            }}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* Left Column: Filterable List */}
        <aside
          className="w-full md:w-96 flex flex-col border-r flex-shrink-0 transition-colors"
          style={{
            backgroundColor: "var(--surface-secondary)",
            borderColor: "var(--surface-border)",
          }}
        >
          {/* Header & Filter Pills */}
          <div className="p-4 border-b space-y-3" style={{ borderColor: "var(--surface-border)" }}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-primary)" }}>
                Query Queue ({filteredItems.length})
              </span>
              <span className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                {groundingRate}% GROUNDED
              </span>
            </div>

            {/* Filter Pills */}
            <div
              className="grid grid-cols-3 gap-1 p-1 rounded-xl border text-xs"
              style={{
                backgroundColor: "var(--surface-primary)",
                borderColor: "var(--surface-border)",
              }}
            >
              {[
                { id: "pending", label: `Review (${pendingItems.length})` },
                { id: "verified", label: `Verified (${verifiedItems.length})` },
                { id: "all", label: `All (${allItems.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id as FilterType)}
                  className="py-1 px-1.5 rounded-lg font-medium text-[11px] transition-all cursor-pointer truncate"
                  style={{
                    backgroundColor: activeFilter === tab.id ? "var(--brand-olive-subtle)" : "transparent",
                    color: activeFilter === tab.id ? "var(--brand-olive)" : "var(--text-secondary)",
                    fontWeight: activeFilter === tab.id ? 600 : 500,
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cards List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {filteredItems.length === 0 ? (
              <div className="py-12 text-center text-xs p-4" style={{ color: "var(--text-muted)" }}>
                No questions found under this filter.
              </div>
            ) : (
              filteredItems.map((item) => (
                <VerificationCard
                  key={item.id}
                  item={item}
                  isSelected={activeItem?.id === item.id}
                  onSelect={(it) => setSelectedItemId(it.id)}
                  onVerify={handleVerify}
                  onExclude={handleExclude}
                />
              ))
            )}
          </div>
        </aside>

        {/* Right Column: Split-Screen Comparison & Proof Inspector */}
        <main
          className="flex-1 flex flex-col min-w-0 overflow-y-auto p-6 md:p-8 space-y-6"
          style={{ backgroundColor: "var(--bg-app)" }}
        >
          {activeItem ? (
            <div className="max-w-3xl mx-auto w-full space-y-6">
              {/* Question & Status Banner */}
              <div
                className="p-6 rounded-2xl border shadow-sm transition-all"
                style={{
                  backgroundColor: "var(--surface-primary)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        activeItem.status === "verified" ? "badge-verified" : "badge-unconfirmed"
                      }`}
                    >
                      {activeItem.status === "verified" ? "✓ VERIFIED IN MATERIAL" : "! UNCONFIRMED BY EMBEDDINGS"}
                    </span>
                    <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
                      {activeItem.askedAt}
                    </span>
                  </div>

                  <span className="text-xs font-mono" style={{ color: "var(--brand-olive)" }}>
                    {activeItem.documentName}
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-bold tracking-tight mb-3" style={{ color: "var(--text-primary)" }}>
                  {activeItem.question}
                </h2>

                <div
                  className="p-4 rounded-xl border text-xs sm:text-sm leading-relaxed"
                  style={{
                    backgroundColor: "var(--surface-secondary)",
                    borderColor: "var(--surface-border)",
                  }}
                >
                  <p className="font-semibold text-xs mb-1" style={{ color: "var(--text-muted)" }}>
                    ASSISTANT RESPONSE:
                  </p>
                  <p style={{ color: "var(--text-primary)" }}>{activeItem.answer}</p>
                </div>
              </div>

              {/* Side-by-side Evidence Analysis */}
              <div
                className="p-6 rounded-2xl border shadow-sm space-y-4"
                style={{
                  backgroundColor: "var(--surface-primary)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: "var(--surface-border)" }}>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4" style={{ color: "var(--brand-olive)" }} />
                    <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-primary)" }}>
                      Closest Matching Syllabus Excerpt
                    </h3>
                  </div>

                  <span
                    className="text-xs font-mono font-bold px-2 py-0.5 rounded border"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: "var(--surface-border)",
                      color: activeItem.status === "verified" ? "var(--status-verified)" : "var(--status-unconfirmed)",
                    }}
                  >
                    {activeItem.status === "verified" ? "Cosine: 0.94 (Direct)" : "Cosine: 0.68 (Below 0.75 Threshold)"}
                  </span>
                </div>

                {activeItem.status === "unconfirmed" ? (
                  <div className="space-y-3">
                    <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      EduTrust&rsquo;s vector search retrieved the closest paragraph from <strong>{activeItem.documentName}</strong>,
                      but the text did not contain an unambiguous factual assertion answering the query:
                    </p>

                    <div
                      className="p-4 rounded-xl border text-xs leading-relaxed"
                      style={{
                        backgroundColor: "var(--surface-secondary)",
                        borderColor: "var(--status-unconfirmed-border)",
                        borderLeft: "3.5px solid var(--status-unconfirmed)",
                      }}
                    >
                      <p style={{ color: "var(--text-primary)" }}>
                        &ldquo;Normalization techniques vary across application domains. While Min-Max normalization maps values to [0,1], Z-score standardization centers data around zero with unit variance. Selection criteria are determined by algorithmic susceptibility to variance.&rdquo;
                      </p>
                    </div>

                    <div
                      className="p-3 rounded-xl text-xs border"
                      style={{
                        backgroundColor: "var(--status-unconfirmed-bg)",
                        borderColor: "var(--status-unconfirmed-border)",
                        color: "var(--status-unconfirmed)",
                      }}
                    >
                      <p className="font-semibold">Why this was flagged:</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed">
                        The material discusses multiple normalization techniques, but never states that one is universally &ldquo;best for every dataset&rdquo;. Answering affirmatively would be a hallucination.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      The text below directly substantiates the assistant&rsquo;s response on Page 12 of <strong>{activeItem.documentName}</strong>:
                    </p>

                    <div
                      className="p-4 rounded-xl border text-xs leading-relaxed"
                      style={{
                        backgroundColor: "var(--status-verified-bg)",
                        borderColor: "var(--status-verified-border)",
                        borderLeft: "3.5px solid var(--status-verified)",
                      }}
                    >
                      <p style={{ color: "var(--text-primary)" }}>
                        &ldquo;Normalization is a preprocessing technique used to scale numerical data into a specific range, typically [0,1] or [−1,1]. It ensures that no single attribute dominates the distance calculations in algorithms such as k-NN or k-means.&rdquo;
                      </p>
                    </div>
                  </div>
                )}

                {/* Laboratory Actions Bar */}
                <div className="pt-4 border-t flex flex-wrap items-center gap-2.5" style={{ borderColor: "var(--surface-border)" }}>
                  {activeItem.status === "unconfirmed" && (
                    <button
                      onClick={() => handleVerify(activeItem.id)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
                      style={{
                        backgroundColor: "var(--brand-olive)",
                        color: "#FFFFFF",
                      }}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm as Grounded</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleFlagForTeacher(activeItem.id)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    style={{
                      borderColor: "var(--surface-border)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Flag for Instructor</span>
                  </button>

                  <button
                    onClick={() => handleExclude(activeItem.id)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border hover:bg-red-50 dark:hover:bg-red-950/20 text-rose-700 dark:text-rose-400 transition-colors cursor-pointer"
                    style={{
                      borderColor: "var(--surface-border)",
                    }}
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Exclude from Notes</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShieldCheck className="w-10 h-10 mb-2" style={{ color: "var(--brand-olive)" }} />
              <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                Select a query from the queue
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
