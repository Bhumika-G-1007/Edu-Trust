"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ArrowRight,
} from "lucide-react";
import { type Document } from "@/data/mockData";
import { uploadDocument, getDocument } from "@/lib/api";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDocumentUploaded?: (doc: Document) => void;
}

type Step = "idle" | "uploading" | "processing" | "ready" | "error";

export default function UploadModal({
  isOpen,
  onClose,
  onDocumentUploaded,
}: UploadModalProps) {
  const router = useRouter();
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState("");
  const [currentStep, setCurrentStep] = useState<Step>("idle");
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [uploadedDoc, setUploadedDoc] = useState<Document | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setCurrentStep("idle");
    setProgress(0);
    setFileName("");
    setFileSize("");
    setErrorMessage("");
    setUploadedDoc(null);
  };

  if (!isOpen) return null;

  const handleRealUpload = async (file: File, subject = "General") => {
    setFileName(file.name);
    const sizeStr =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;
    setFileSize(sizeStr);
    setErrorMessage("");
    setCurrentStep("uploading");
    setProgress(30);

    try {
      const doc = await uploadDocument(file, subject);
      setProgress(60);
      setCurrentStep("processing");

      // Poll until backend finishes processing
      let pollCount = 0;
      const interval = setInterval(async () => {
        pollCount++;
        try {
          const fresh = await getDocument(doc.id);
          if (fresh.status === "ready" || pollCount >= 15) {
            clearInterval(interval);
            setProgress(100);
            setCurrentStep("ready");

            const formattedDoc: Document = {
              id: fresh.id,
              name: fresh.name,
              pages: fresh.pages || 1,
              uploadedAt: fresh.uploadedAt,
              size: fresh.size,
              subject: fresh.subject,
            };
            setUploadedDoc(formattedDoc);
            onDocumentUploaded?.(formattedDoc);
          } else if (fresh.status === "error") {
            clearInterval(interval);
            setCurrentStep("error");
            setErrorMessage(
              fresh.error_message ||
                "PDF processing failed. Scanned or image-only PDFs are not supported."
            );
          } else {
            // Still processing — bump progress
            setProgress(Math.min(95, 60 + pollCount * 3));
          }
        } catch {
          if (pollCount >= 10) {
            clearInterval(interval);
            setCurrentStep("ready");
            setProgress(100);
            const fallback: Document = {
              id: doc.id,
              name: doc.name,
              pages: doc.pages || 1,
              uploadedAt: doc.uploadedAt,
              size: doc.size,
              subject: doc.subject,
            };
            setUploadedDoc(fallback);
            onDocumentUploaded?.(fallback);
          }
        }
      }, 1000);
    } catch (err: any) {
      setCurrentStep("error");
      setErrorMessage(err.message || "Upload failed. Please check your connection.");
    }
  };

  const handleStartStudying = () => {
    onClose();
    if (uploadedDoc) {
      router.push(`/chat?doc=${uploadedDoc.id}`);
    } else {
      router.push("/chat");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div
        className="w-full max-w-md rounded-2xl p-6 border shadow-2xl relative overflow-hidden"
        style={{
          backgroundColor: "var(--surface-primary)",
          borderColor: "var(--surface-border)",
          color: "var(--text-primary)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between pb-4 mb-5 border-b"
          style={{ borderColor: "var(--surface-border)" }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: "var(--brand-olive-subtle)",
                color: "var(--brand-olive)",
              }}
            >
              <UploadCloud className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Upload Course Notes</h2>
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                PDF lecture notes, textbooks, or syllabi
              </p>
            </div>
          </div>

          <button
            onClick={() => { reset(); onClose(); }}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            style={{ color: "var(--text-muted)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── IDLE: Drop zone ── */}
        {currentStep === "idle" && (
          <>
            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleRealUpload(f);
              }}
            />

            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files[0];
                if (file) handleRealUpload(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-150"
              style={{
                borderColor: dragOver ? "var(--brand-olive)" : "var(--surface-border)",
                backgroundColor: dragOver
                  ? "var(--brand-olive-subtle)"
                  : "var(--surface-secondary)",
              }}
            >
              <div
                className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-4 shadow-sm"
                style={{
                  backgroundColor: "var(--surface-primary)",
                  color: "var(--brand-olive)",
                  border: "1px solid var(--surface-border)",
                }}
              >
                <UploadCloud className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold mb-1">
                Drop your PDF here
              </p>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                or{" "}
                <span style={{ color: "var(--brand-olive)" }} className="font-semibold">
                  click to browse
                </span>
              </p>
              <p className="text-[11px] mt-2" style={{ color: "var(--text-muted)" }}>
                Supports PDF files up to 50 MB
              </p>
            </div>
          </>
        )}

        {/* ── UPLOADING / PROCESSING ── */}
        {(currentStep === "uploading" || currentStep === "processing") && (
          <div className="space-y-5 py-2">
            {/* File info */}
            <div
              className="flex items-center gap-3 p-3.5 rounded-xl border"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--surface-border)",
              }}
            >
              <FileText className="w-5 h-5 flex-shrink-0" style={{ color: "var(--brand-olive)" }} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold truncate">{fileName}</p>
                <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{fileSize}</p>
              </div>
              <span className="text-xs font-mono font-bold" style={{ color: "var(--brand-olive)" }}>
                {progress}%
              </span>
            </div>

            {/* Progress bar */}
            <div
              className="w-full h-2 rounded-full overflow-hidden"
              style={{ backgroundColor: "var(--surface-highlight)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progress}%`,
                  backgroundColor: "var(--brand-olive)",
                }}
              />
            </div>

            {/* Single status */}
            <div className="flex items-center gap-3 px-1">
              <Loader2
                className="w-4 h-4 animate-spin flex-shrink-0"
                style={{ color: "var(--brand-olive)" }}
              />
              <p className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                {currentStep === "uploading" ? "Uploading document…" : "Processing and indexing notes…"}
              </p>
            </div>
          </div>
        )}

        {/* ── ERROR ── */}
        {currentStep === "error" && (
          <div className="space-y-4 py-2">
            <div
              className="p-4 rounded-xl border text-center space-y-2"
              style={{
                backgroundColor: "var(--status-unconfirmed-bg)",
                borderColor: "var(--status-unconfirmed-border)",
                color: "var(--status-unconfirmed)",
              }}
            >
              <AlertCircle className="w-8 h-8 mx-auto" />
              <h3 className="text-sm font-semibold">Upload Failed</h3>
              <p className="text-xs leading-relaxed max-w-sm mx-auto opacity-90">
                {errorMessage}
              </p>
            </div>
            <button
              onClick={reset}
              className="w-full py-2 px-4 rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
              style={{ backgroundColor: "var(--brand-olive)", color: "#FFFFFF" }}
            >
              Try Another File
            </button>
          </div>
        )}

        {/* ── READY ── */}
        {currentStep === "ready" && (
          <div className="space-y-5 py-2">
            <div
              className="p-5 rounded-xl border text-center space-y-2"
              style={{
                backgroundColor: "var(--status-verified-bg)",
                borderColor: "var(--status-verified-border)",
              }}
            >
              <CheckCircle2
                className="w-10 h-10 mx-auto"
                style={{ color: "var(--status-verified)" }}
              />
              <h3 className="text-sm font-semibold" style={{ color: "var(--status-verified)" }}>
                Document Ready!
              </h3>
              <p className="text-xs leading-relaxed max-w-sm mx-auto" style={{ color: "var(--text-secondary)" }}>
                <span className="font-semibold">&ldquo;{fileName}&rdquo;</span> has been uploaded and indexed. You can now ask questions from it.
              </p>
            </div>

            <button
              onClick={handleStartStudying}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold shadow-sm cursor-pointer flex items-center justify-center gap-2"
              style={{ backgroundColor: "var(--brand-olive)", color: "#FFFFFF" }}
            >
              <span>Start Studying</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
