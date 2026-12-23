"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Binary,
  SearchCode,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Layers,
  Database,
  Eye,
  type LucideIcon,
} from "lucide-react";

interface PipelineStep {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: LucideIcon;
  details: {
    metric: string;
    description: string;
    codeSnippet: string;
  };
}

const steps: PipelineStep[] = [
  {
    id: "ingest",
    number: "01",
    title: "Document Ingestion",
    subtitle: "Course Syllabus & Notes",
    badge: "PDF Text Extraction",
    icon: FileText,
    details: {
      metric: "Page-level extraction",
      description: "Uploaded PDF documents are normalized and split with structural page-level awareness.",
      codeSnippet: "ingest(PDF) -> pages[1..N] -> text_extraction",
    },
  },
  {
    id: "chunk",
    number: "02",
    title: "Semantic Chunking",
    subtitle: "Vector Embeddings",
    badge: "Semantic Chunks",
    icon: Binary,
    details: {
      metric: "HNSW Vector Index",
      description: "Text is broken into overlapping semantic windows preserved with precise page anchors.",
      codeSnippet: "chunk(window=500, stride=50) -> chroma_db.upsert()",
    },
  },
  {
    id: "retrieve",
    number: "03",
    title: "Vector Retrieval",
    subtitle: "Similarity Matching",
    badge: "Cosine Similarity",
    icon: SearchCode,
    details: {
      metric: "Semantic matching",
      description: "Queries search the localized vector store to isolate exact textbook paragraphs.",
      codeSnippet: "chroma_db.query(question_vector, k=4)",
    },
  },
  {
    id: "verify",
    number: "04",
    title: "Answer Verification",
    subtitle: "Grounded Attribution",
    badge: "Evidence Verification",
    icon: ShieldCheck,
    details: {
      metric: "Evidence Grounding",
      description: "Every answer is verified against retrieved chunks or flagged with an unconfirmed warning.",
      codeSnippet: "verify_groundedness(response, citations) -> Confirmed ✓",
    },
  },
];

export default function KnowledgePipeline() {
  const [activeStep, setActiveStep] = useState<number>(3); // Default to Step 4 (Verify)

  const selected = steps[activeStep];
  const Icon = selected.icon;

  return (
    <div
      className="p-6 rounded-2xl border transition-all duration-200"
      style={{
        backgroundColor: "var(--surface-primary)",
        borderColor: "var(--surface-border)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b" style={{ borderColor: "var(--surface-border)" }}>
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{
              backgroundColor: "var(--brand-olive-subtle)",
              color: "var(--brand-olive)",
            }}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
              The EduTrust Grounding Architecture
            </h2>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Interactive RAG verification pipeline running locally on your course material
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="text-[11px] font-mono px-2 py-0.5 rounded-md border"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--surface-border)",
              color: "var(--text-secondary)",
            }}
          >
            PIPELINE STATUS: HEALTHY
          </span>
        </div>
      </div>

      {/* 4 Interactive Stages Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 my-5">
        {steps.map((st, idx) => {
          const isSelected = activeStep === idx;
          const StepIcon = st.icon;

          return (
            <button
              key={st.id}
              onClick={() => setActiveStep(idx)}
              className="group relative text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden"
              style={{
                backgroundColor: isSelected ? "var(--surface-secondary)" : "transparent",
                borderColor: isSelected ? "var(--brand-olive)" : "var(--surface-border)",
                boxShadow: isSelected ? "var(--shadow-sm)" : "none",
              }}
            >
              {/* Active top line */}
              {isSelected && (
                <div
                  className="absolute top-0 left-0 right-0 h-0.5"
                  style={{ backgroundColor: "var(--brand-olive)" }}
                />
              )}

              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-[10px] font-mono font-bold"
                  style={{
                    color: isSelected ? "var(--brand-olive)" : "var(--text-muted)",
                  }}
                >
                  STAGE {st.number}
                </span>
                <StepIcon
                  className="w-4 h-4 transition-colors"
                  style={{
                    color: isSelected ? "var(--brand-olive)" : "var(--text-muted)",
                  }}
                />
              </div>

              <p
                className="text-xs font-semibold truncate"
                style={{
                  color: isSelected ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                {st.title}
              </p>
              <p className="text-[11px] truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                {st.subtitle}
              </p>

              <div className="mt-3 flex items-center justify-between">
                <span
                  className="text-[10px] font-medium px-1.5 py-0.5 rounded border truncate"
                  style={{
                    backgroundColor: isSelected ? "var(--surface-primary)" : "var(--surface-highlight)",
                    borderColor: "var(--surface-border)",
                    color: isSelected ? "var(--text-primary)" : "var(--text-muted)",
                  }}
                >
                  {st.badge}
                </span>

                {isSelected && (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Detailed Stage Inspector Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selected.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.15 }}
          className="p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{
            backgroundColor: "var(--surface-secondary)",
            borderColor: "var(--surface-border)",
          }}
        >
          <div className="flex items-start gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm"
              style={{
                backgroundColor: "var(--brand-olive)",
                color: "#FFFFFF",
              }}
            >
              <Icon className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  {selected.title}:
                </span>
                <span className="text-xs font-medium" style={{ color: "var(--brand-olive)" }}>
                  {selected.details.metric}
                </span>
              </div>
              <p className="text-xs mt-1 max-w-xl leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {selected.details.description}
              </p>
            </div>
          </div>

          <div
            className="px-3 py-2 rounded-lg font-mono text-[11px] border self-start md:self-auto overflow-x-auto max-w-full"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--surface-border)",
              color: "var(--text-primary)",
            }}
          >
            <code>{selected.details.codeSnippet}</code>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
