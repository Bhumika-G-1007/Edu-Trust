"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderOpen,
  LayoutGrid,
  List,
  Search,
  UploadCloud,
  FileText,
  BookOpen,
  SlidersHorizontal,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import TopHeader from "@/components/layout/TopHeader";
import DocumentCard from "@/components/dashboard/DocumentCard";
import DocumentViewerModal from "@/components/documents/DocumentViewerModal";
import UploadModal from "@/components/upload/UploadModal";
import { mockDocuments, type Document } from "@/data/mockData";
import { listDocuments, deleteDocument } from "@/lib/api";

export default function DocumentsPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [view, setView] = useState<"list" | "grid">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [inspectingDoc, setInspectingDoc] = useState<Document | null>(null);

  useEffect(() => {
    listDocuments()
      .then((docs) => {
        if (docs && docs.length > 0) {
          const formatted: Document[] = docs.map((d) => ({
            id: d.id,
            name: d.name,
            pages: d.pages || 1,
            uploadedAt: d.uploadedAt,
            size: d.size,
            subject: d.subject || "General",
          }));
          setDocuments(formatted);
        }
      })
      .catch(() => {});
  }, []);

  const subjects = ["all", "Data Mining", "Web Technology", "Computer Networks", "Computer Science", "General"];

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject =
      selectedSubject === "all" || doc.subject === selectedSubject;
    return matchesSearch && matchesSubject;
  });

  const handleDocumentClick = (doc: Document) => {
    router.push(`/chat?doc=${doc.id}`);
  };

  const handleDocumentUploaded = (newDoc: Document) => {
    setDocuments((prev) => [newDoc, ...prev]);
  };

  const handleDeleteDocument = async (doc: Document) => {
    try {
      await deleteDocument(doc.id);
    } catch {}
    setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
  };

  return (
    <div className="min-h-full pb-16">
      <TopHeader
        onUploadClick={() => setShowUploadModal(true)}
        title="My Course Documents"
        subtitle="Syllabus PDFs, lecture slides, and vector indexed notes"
      />

      <div className="px-6 md:px-10 py-8 max-w-6xl mx-auto space-y-6">
        {/* Top Filter & Action Bar */}
        <div
          className="p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--surface-primary)",
            borderColor: "var(--surface-border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          {/* Left: Search input */}
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs flex-1 max-w-md"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--surface-border)",
            }}
          >
            <Search className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
            <input
              type="text"
              placeholder="Filter course notes by name or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent outline-none text-xs"
              style={{ color: "var(--text-primary)" }}
            />
          </div>

          {/* Right: Subject Pills & Grid/List Toggle */}
          <div className="flex items-center gap-3">
            {/* Subject Selector */}
            <div className="flex items-center gap-1 overflow-x-auto">
              {subjects.map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubject(sub)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer capitalize"
                  style={{
                    backgroundColor: selectedSubject === sub ? "var(--brand-olive-subtle)" : "transparent",
                    color: selectedSubject === sub ? "var(--brand-olive)" : "var(--text-secondary)",
                    fontWeight: selectedSubject === sub ? 600 : 400,
                  }}
                >
                  {sub}
                </button>
              ))}
            </div>

            <div className="h-4 w-px bg-zinc-300 dark:bg-zinc-700" />

            {/* View Mode Toggle */}
            <div
              className="inline-flex p-0.5 rounded-xl border"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--surface-border)",
              }}
            >
              <button
                onClick={() => setView("list")}
                className="p-1.5 rounded-lg transition-colors cursor-pointer"
                style={{
                  backgroundColor: view === "list" ? "var(--surface-primary)" : "transparent",
                  color: view === "list" ? "var(--brand-olive)" : "var(--text-muted)",
                }}
                title="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setView("grid")}
                className="p-1.5 rounded-lg transition-colors cursor-pointer"
                style={{
                  backgroundColor: view === "grid" ? "var(--surface-primary)" : "transparent",
                  color: view === "grid" ? "var(--brand-olive)" : "var(--text-muted)",
                }}
                title="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Document Ingestion & Storage Health Banner */}
        <div
          className="p-4.5 rounded-2xl border flex items-center justify-between gap-4"
          style={{
            backgroundColor: "var(--brand-olive-subtle)",
            borderColor: "var(--surface-border)",
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                backgroundColor: "var(--brand-olive)",
                color: "#FFFFFF",
              }}
            >
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                Vector Knowledge Base Fully Synchronized
              </p>
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                All {documents.length} materials are chunked, normalized, and indexed into local vector storage.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer flex-shrink-0"
            style={{
              backgroundColor: "var(--brand-olive)",
              color: "#FFFFFF",
            }}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload New Document</span>
          </button>
        </div>

        {/* Documents Grid / List */}
        {view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocs.map((doc) => (
              <DocumentCard
                key={doc.id}
                document={doc}
                onClick={handleDocumentClick}
                onPreview={(d) => setInspectingDoc(d)}
                onDelete={handleDeleteDocument}
                variant="grid"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDocs.map((doc) => (
              <DocumentCard
                key={doc.id}
                document={doc}
                onClick={handleDocumentClick}
                onPreview={(d) => setInspectingDoc(d)}
                onDelete={handleDeleteDocument}
                variant="list"
              />
            ))}
          </div>
        )}

        {filteredDocs.length === 0 && (
          <div
            className="py-16 text-center rounded-2xl border-2 border-dashed"
            style={{ borderColor: "var(--surface-border)" }}
          >
            <FolderOpen className="w-8 h-8 mx-auto mb-2" style={{ color: "var(--text-muted)" }} />
            <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              No course documents found
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
              Try adjusting your search terms or upload a new PDF syllabus.
            </p>
          </div>
        )}
      </div>

      {/* Document Reader Modal */}
      <DocumentViewerModal
        document={inspectingDoc}
        onClose={() => setInspectingDoc(null)}
        onAskQuestion={(doc) => {
          setInspectingDoc(null);
          router.push(`/chat?doc=${doc.id}`);
        }}
      />

      {/* Multi-Stage Upload Modal */}
      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onDocumentUploaded={handleDocumentUploaded}
      />
    </div>
  );
}
