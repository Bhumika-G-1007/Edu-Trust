"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  ArrowRight,
  ShieldCheck,
  FolderOpen,
  HelpCircle,
  Clock,
  CheckCircle2,
  UploadCloud,
  FileText,
} from "lucide-react";
import TopHeader from "@/components/layout/TopHeader";
import DocumentCard from "@/components/dashboard/DocumentCard";
import UploadModal from "@/components/upload/UploadModal";
import type { Document } from "@/data/mockData";
import { listDocuments, getStats, getRecentActivity, deleteDocument, type StatsOut, type RecentActivity } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [stats, setStats] = useState<StatsOut>({
    documents_count: 0,
    questions_asked: 0,
    verified_answers: 0,
    grounding_rate: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    // 1. Fetch real documents
    listDocuments()
      .then((docs) => {
        if (docs && docs.length > 0) {
          setDocuments(
            docs.map((d) => ({
              id: d.id,
              name: d.name,
              pages: d.pages || 1,
              uploadedAt: d.uploadedAt,
              size: d.size,
              subject: d.subject || "General",
            }))
          );
        } else {
          setDocuments([]);
        }
      })
      .catch(() => {});

    // 2. Fetch real stats
    getStats()
      .then((s) => setStats(s))
      .catch(() => {});

    // 3. Fetch real activity
    getRecentActivity()
      .then((act) => {
        if (act && act.length > 0) {
          setRecentActivity(act);
        } else {
          setRecentActivity([]);
        }
      })
      .catch(() => {});
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/chat?q=${encodeURIComponent(query)}`);
    } else {
      router.push("/chat");
    }
  };

  const handleDocumentClick = (doc: Document) => {
    router.push(`/chat?doc=${doc.id}`);
  };

  const handleDocumentUploaded = (newDoc: Document) => {
    setDocuments((prev) => [newDoc, ...prev]);
    getStats().then((s) => setStats(s)).catch(() => {});
  };

  const handleDeleteDocument = async (doc: Document) => {
    try {
      await deleteDocument(doc.id);
    } catch {}
    setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
    getStats().then((s) => setStats(s)).catch(() => {});
  };

  const groundingPercentage = stats.questions_asked > 0
    ? Math.round(stats.grounding_rate)
    : 0;

  return (
    <div className="min-h-full pb-16">
      {/* Dynamic Top Header */}
      <TopHeader
        onUploadClick={() => setShowUploadModal(true)}
        title="Overview"
        subtitle="Course notes, RAG vector index, and citation telemetry"
      />

      <div className="px-6 md:px-10 py-8 max-w-6xl mx-auto space-y-8">
        {/* Central Hero Query Unit */}
        <section
          className="p-6 sm:p-8 rounded-3xl border transition-all relative overflow-hidden"
          style={{
            backgroundColor: "var(--surface-primary)",
            borderColor: "var(--surface-border)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <div className="max-w-3xl">
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight mb-2"
              style={{ color: "var(--text-primary)" }}
            >
              Study Assistant
            </h1>
            <p
              className="text-xs sm:text-sm mb-5 leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Ask any question across your uploaded course notes. Answers are verified with exact page citations.
            </p>

            {/* Prominent Search Query Bar */}
            <form onSubmit={handleSearchSubmit}>
              <div
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl border transition-all duration-200 focus-within:ring-2 focus-within:ring-[var(--brand-olive)] shadow-sm"
                style={{
                  backgroundColor: "var(--surface-secondary)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <div className="flex items-center gap-3 flex-1 px-2 sm:px-0 sm:pl-2">
                  <Search
                    className="w-4 h-4 flex-shrink-0"
                    style={{ color: "var(--brand-olive)" }}
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search your notes or ask a question..."
                    className="w-full bg-transparent outline-none text-xs sm:text-sm min-w-0"
                    style={{ color: "var(--text-primary)" }}
                  />
                </div>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all hover:brightness-105 active:scale-95 cursor-pointer flex-shrink-0"
                  style={{
                    backgroundColor: "var(--brand-olive)",
                    color: "#FFFFFF",
                  }}
                >
                  <span>Ask Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Clean Student Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div
            className="p-4.5 rounded-2xl border transition-all"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--surface-border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  backgroundColor: "var(--brand-olive-subtle)",
                  color: "var(--brand-olive)",
                }}
              >
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-bold font-mono" style={{ color: "var(--text-primary)" }}>
                  {documents.length}
                </p>
                <p className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                  Uploaded Course Notes
                </p>
              </div>
            </div>
          </div>

          <div
            className="p-4.5 rounded-2xl border transition-all"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--surface-border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  backgroundColor: "var(--brand-olive-subtle)",
                  color: "var(--brand-olive)",
                }}
              >
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-bold font-mono" style={{ color: "var(--text-primary)" }}>
                  {stats.questions_asked}
                </p>
                <p className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                  Questions Asked
                </p>
              </div>
            </div>
          </div>

          <div
            className="p-4.5 rounded-2xl border transition-all"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--surface-border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  backgroundColor: "var(--status-verified-bg)",
                  color: "var(--status-verified)",
                }}
              >
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-bold font-mono" style={{ color: "var(--status-verified)" }}>
                  {stats.verified_answers}
                </p>
                <p className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                  Page-Verified Answers
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Dual Column: Course Material + Recent Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Course Material */}
          <div
            className="lg:col-span-2 p-6 rounded-2xl border transition-all"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--surface-border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b" style={{ borderColor: "var(--surface-border)" }}>
              <div>
                <h3
                  className="text-sm font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Uploaded Course Documents
                </h3>
                <p
                  className="text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Select a document to ask questions in Study Chat
                </p>
              </div>

              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-1 text-xs font-semibold cursor-pointer"
                style={{ color: "var(--brand-olive)" }}
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload PDF</span>
              </button>
            </div>

            {documents.length > 0 ? (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    onClick={handleDocumentClick}
                    onPreview={() => router.push(`/documents`)}
                    onDelete={handleDeleteDocument}
                    variant="list"
                  />
                ))}
              </div>
            ) : (
              <div
                className="py-12 text-center rounded-xl border border-dashed"
                style={{ borderColor: "var(--surface-border)" }}
              >
                <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" style={{ color: "var(--brand-olive)" }} />
                <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  No course documents uploaded yet
                </p>
                <p className="text-[11px] mt-1 mb-3" style={{ color: "var(--text-secondary)" }}>
                  Upload your syllabus or lecture PDF notes to begin asking questions.
                </p>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer shadow-xs"
                  style={{ backgroundColor: "var(--brand-olive)" }}
                >
                  Upload PDF Notes
                </button>
              </div>
            )}
          </div>

          {/* Right 1 Col: Recent Grounding Timeline */}
          <div
            className="p-6 rounded-2xl border transition-all"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--surface-border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b" style={{ borderColor: "var(--surface-border)" }}>
              <h3
                className="text-sm font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Recent Grounding Feed
              </h3>
              <span
                className="text-[10px] font-mono"
                style={{ color: "var(--text-muted)" }}
              >
                LIVE
              </span>
            </div>

            {recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.map((act) => {
                  const isConfirmed = act.status === "confirmed";
                  return (
                    <div
                      key={act.id}
                      onClick={() => router.push("/chat")}
                      className="p-3 rounded-xl border transition-all hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer text-xs"
                      style={{
                        borderColor: "var(--surface-border)",
                      }}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                            isConfirmed ? "badge-verified" : "badge-unconfirmed"
                          }`}
                        >
                          {isConfirmed ? "CONFIRMED" : "NOT CONFIRMED"}
                        </span>
                        <span
                          className="text-[10px] font-mono"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {act.time}
                        </span>
                      </div>

                      <p
                        className="font-medium line-clamp-1 mb-1"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {act.query}
                      </p>

                      <div
                        className="flex items-center justify-between text-[10px]"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        <span className="truncate max-w-[150px]">{act.doc}</span>
                        <span className="font-mono">{act.status}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className="py-12 text-center rounded-xl border border-dashed"
                style={{ borderColor: "var(--surface-border)" }}
              >
                <HelpCircle className="w-8 h-8 mx-auto mb-2 opacity-40" style={{ color: "var(--text-muted)" }} />
                <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  No questions asked yet
                </p>
                <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>
                  Your questions and evidence verification will appear here.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Global Upload Modal */}
      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onDocumentUploaded={handleDocumentUploaded}
      />
    </div>
  );
}
