"use client";

import React, { useState } from "react";
import {
  Search,
  UploadCloud,
  CheckCircle2,
  Bell,
  Command,
  HelpCircle,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeProvider";

interface TopHeaderProps {
  onUploadClick?: () => void;
  title?: string;
  subtitle?: string;
}

export default function TopHeader({
  onUploadClick,
  title,
  subtitle,
}: TopHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between px-6 py-3.5 backdrop-blur-md transition-colors duration-200"
      style={{
        backgroundColor: "rgba(var(--bg-app), 0.85)",
        borderBottom: "1px solid var(--surface-border)",
      }}
    >
      {/* Left: Breadcrumbs or Dynamic Page Context */}
      <div className="flex items-center gap-3 min-w-0">
        {title ? (
          <div>
            <h1
              className="text-base font-semibold tracking-tight leading-none"
              style={{ color: "var(--text-primary)" }}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                className="text-xs mt-1 truncate"
                style={{ color: "var(--text-secondary)" }}
              >
                {subtitle}
              </p>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs">
            <span
              className="font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              Workspace
            </span>
            <span style={{ color: "var(--text-muted)" }}>/</span>
            <span
              className="font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              EduTrust Engine
            </span>
          </div>
        )}
      </div>

      {/* Center / Right: Global Search & Actions */}
      <div className="flex items-center gap-3">
        {/* Quick Search Bar */}
        <div
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition-all duration-150 focus-within:ring-2 focus-within:ring-[var(--brand-olive)]"
          style={{
            backgroundColor: "var(--surface-primary)",
            borderColor: "var(--surface-border)",
            width: "280px",
          }}
        >
          <Search
            className="w-3.5 h-3.5 flex-shrink-0"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            type="text"
            placeholder="Search notes, citations, formulas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent outline-none text-xs"
            style={{
              color: "var(--text-primary)",
            }}
          />
          <span
            className="text-[10px] font-mono px-1.5 py-0.5 rounded border"
            style={{
              backgroundColor: "var(--surface-highlight)",
              borderColor: "var(--surface-border)",
              color: "var(--text-muted)",
            }}
          >
            ⌘K
          </span>
        </div>

        {/* RAG Verification Engine Status Chip */}
        <div
          className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border"
          style={{
            backgroundColor: "var(--status-verified-bg)",
            borderColor: "var(--status-verified-border)",
            color: "var(--status-verified)",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Strict Grounding Active</span>
        </div>

        {/* Upload Action CTA */}
        {onUploadClick && (
          <button
            onClick={onUploadClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-sm transition-all duration-150 hover:brightness-105 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: "var(--brand-olive)",
              color: "#FFFFFF",
            }}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload PDF</span>
          </button>
        )}

        {/* Theme Toggle Pill */}
        <div className="hidden sm:block">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
