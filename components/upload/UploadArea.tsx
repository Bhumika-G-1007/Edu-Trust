"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Document } from "@/data/mockData";

interface UploadAreaProps {
  onUpload?: (doc: Document) => void;
}

const generateId = () => `doc-${Date.now()}`;

const formatDate = () => {
  const now = new Date();
  return now.toISOString().split("T")[0];
};

export default function UploadArea({ onUpload }: UploadAreaProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "processing" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const simulateUpload = (file: File) => {
    setUploadedFile(file);
    setStatus("processing");
    setProgress(15);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 95;
        }
        return prev + 25;
      });
    }, 250);

    setTimeout(() => {
      clearInterval(interval);
      setProgress(100);
      setStatus("done");

      const newDoc: Document = {
        id: generateId(),
        name: file.name,
        pages: Math.floor(Math.random() * 45) + 12,
        uploadedAt: formatDate(),
        size: `${(Math.max(file.size, 1024 * 500) / (1024 * 1024)).toFixed(1)} MB`,
        subject: "Course Notes",
      };
      onUpload?.(newDoc);
    }, 1200);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) simulateUpload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) simulateUpload(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const reset = () => {
    setUploadedFile(null);
    setStatus("idle");
    setProgress(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="w-full select-none">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
        className="hidden"
        onChange={handleFileChange}
      />

      <AnimatePresence mode="wait">
        {status === "done" && uploadedFile ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="rounded-2xl px-6 py-8 text-center border"
            style={{
              background: "linear-gradient(145deg, #EAF4EE 0%, #DCEFE2 100%)",
              borderColor: "#C6E2CF",
              boxShadow: "0 6px 20px -4px rgba(76, 138, 106, 0.15)",
            }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3.5 shadow-sm"
              style={{ background: "#FFFFFF", border: "1.5px solid #C6E2CF" }}
            >
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="11" r="9" stroke="var(--confirmed)" strokeWidth="1.5" />
                <path
                  d="M7 11l3 3 5-5.5"
                  stroke="var(--confirmed)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>

            <h4 className="text-sm font-bold mb-1" style={{ color: "var(--confirmed)" }}>
              Ready to study
            </h4>
            <p className="text-xs font-medium" style={{ color: "#37654E" }}>
              <strong>{uploadedFile.name}</strong> indexed into vector chunks.
            </p>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={reset}
              className="mt-4 text-xs font-semibold px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
              style={{
                background: "#FFFFFF",
                border: "1px solid #C6E2CF",
                color: "var(--confirmed)",
              }}
            >
              Upload another file
            </motion.button>
          </motion.div>
        ) : status === "processing" ? (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="rounded-2xl px-6 py-8 text-center border"
            style={{
              background: "var(--highlight)",
              borderColor: "var(--border)",
            }}
          >
            <div className="max-w-xs mx-auto mb-3">
              <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
                <span style={{ color: "var(--text-main)" }}>
                  Processing {uploadedFile?.name}…
                </span>
                <span className="font-mono" style={{ color: "var(--primary)" }}>
                  {progress}%
                </span>
              </div>
              {/* Animated Progress Bar in Primary Teal */}
              <div className="w-full h-2 rounded-full bg-[var(--surface)] overflow-hidden">
                <motion.div
                  className="h-full bg-[var(--primary)] rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>
            </div>
            <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
              Extracting textual chunks and building grounded reference map…
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            whileHover={{ scale: 1.006, y: -1 }}
            whileTap={{ scale: 0.995 }}
            className="rounded-2xl px-6 py-10 text-center cursor-pointer relative overflow-hidden transition-all duration-200"
            style={{
              background: isDragging ? "var(--highlight)" : "#FFFFFF",
              border: isDragging
                ? "2px dashed var(--primary)"
                : "1.5px dashed var(--border)",
              boxShadow: isDragging
                ? "0 10px 25px -5px rgba(66, 106, 114, 0.18)"
                : "0 2px 8px rgba(38, 59, 66, 0.03)",
            }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => inputRef.current?.click()}
          >
            {/* Animated dashed boundary indicator when dragging */}
            {isDragging && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-[#426A720D] pointer-events-none"
              />
            )}

            {/* Document upload icon */}
            <motion.div
              whileHover={{ rotateY: 15 }}
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3.5 shadow-sm"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path
                  d="M3 5.5A2.5 2.5 0 015.5 3h8.086a2.5 2.5 0 011.768.732l3.914 3.914A2.5 2.5 0 0120 9.414V18.5A2.5 2.5 0 0117.5 21H5.5A2.5 2.5 0 013 18.5v-13z"
                  stroke="var(--primary)"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path d="M13 3v4.5a.5.5 0 00.5.5H18" stroke="var(--primary)" strokeWidth="1.4" strokeLinecap="round" />
                <path
                  d="M11 11v5M8.5 13.5L11 11l2.5 2.5"
                  stroke="var(--primary)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>

            <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-main)" }}>
              Drag & drop lecture notes here, or{" "}
              <span className="underline" style={{ color: "var(--primary)" }}>
                browse files
              </span>
            </p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Supports PDF, DOCX, PPTX, or Markdown lecture slides
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
