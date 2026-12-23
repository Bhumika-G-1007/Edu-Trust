"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Check,
  Copy,
  ExternalLink,
  BookOpen,
  Sparkles,
} from "lucide-react";
import type { ChatMessage as ChatMessageType, Citation as CitationType } from "@/data/mockData";
import GroundedBadge from "./GroundedBadge";
import UnconfirmedBadge from "./UnconfirmedBadge";
import PartiallyConfirmedBadge from "./PartiallyConfirmedBadge";
import UnableToAnswerBadge from "./UnableToAnswerBadge";
import Citation from "./Citation";

interface ChatMessageProps {
  message: ChatMessageType;
  onCitationClick?: (citation: CitationType) => void;
}

function renderMarkdownContent(content: string) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let currentList: React.ReactNode[] = [];

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`ul-${elements.length}`} className="my-2 space-y-1 pl-4 list-disc marker:text-[var(--brand-olive)]">
          {currentList}
        </ul>
      );
      currentList = [];
    }
  };

  const formatInline = (text: string): React.ReactNode => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
        return (
          <strong key={idx} className="font-semibold" style={{ color: "var(--text-primary)" }}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      return;
    }

    if (trimmed.startsWith("### ")) {
      flushList();
      elements.push(
        <h4 key={index} className="text-xs sm:text-sm font-bold mt-3 mb-1" style={{ color: "var(--brand-olive)" }}>
          {formatInline(trimmed.replace(/^###\s+/, ""))}
        </h4>
      );
    } else if (trimmed.startsWith("## ")) {
      flushList();
      elements.push(
        <h3 key={index} className="text-sm sm:text-base font-bold mt-3.5 mb-1.5" style={{ color: "var(--text-primary)" }}>
          {formatInline(trimmed.replace(/^##\s+/, ""))}
        </h3>
      );
    } else if (trimmed.startsWith("# ")) {
      flushList();
      elements.push(
        <h2 key={index} className="text-base sm:text-lg font-bold mt-4 mb-2" style={{ color: "var(--text-primary)" }}>
          {formatInline(trimmed.replace(/^#\s+/, ""))}
        </h2>
      );
    } else if (trimmed.startsWith("* ") || trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
      const itemText = trimmed.replace(/^[\*\-•]\s+/, "");
      currentList.push(
        <li key={`li-${index}`} className="text-xs sm:text-sm leading-relaxed">
          {formatInline(itemText)}
        </li>
      );
    } else {
      flushList();
      elements.push(
        <p key={index} className="text-xs sm:text-sm leading-relaxed my-1.5" style={{ color: "var(--text-primary)" }}>
          {formatInline(trimmed)}
        </p>
      );
    }
  });

  flushList();
  return <div className="space-y-1">{elements}</div>;
}

export default function ChatMessage({
  message,
  onCitationClick,
}: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = () => {
    navigator.clipboard?.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (isUser) {
    return (
      <div className="flex justify-end mb-4 select-none">
        <div
          className="max-w-[82%] sm:max-w-[72%] px-4 py-3 rounded-2xl rounded-tr-sm text-xs sm:text-sm font-medium shadow-sm leading-relaxed"
          style={{
            backgroundColor: "var(--brand-olive)",
            color: "#FFFFFF",
          }}
        >
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3.5 mb-6 group">
      {/* EduTrust Assistant Avatar */}
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm"
        style={{
          backgroundColor: "var(--surface-primary)",
          border: "1px solid var(--surface-border)",
          color: "var(--brand-olive)",
        }}
      >
        <ShieldCheck className="w-4.5 h-4.5" />
      </div>

      <div className="flex-1 min-w-0">
        {/* Message Container Card */}
        <div
          className="p-4 sm:p-5 rounded-2xl border text-xs sm:text-sm leading-relaxed relative"
          style={{
            backgroundColor: "var(--surface-primary)",
            borderColor: "var(--surface-border)",
            color: "var(--text-primary)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="prose prose-sm max-w-none dark:prose-invert">
            {renderMarkdownContent(message.content)}
          </div>

          {/* Verification Status Banner */}
          {message.groundedness === "confirmed" && (
            <GroundedBadge
              confidence={
                message.similarityScore
                  ? `${Math.round(message.similarityScore * 100)}%`
                  : "94%"
              }
            />
          )}

          {message.groundedness === "partial" && (
            <PartiallyConfirmedBadge note={message.groundednessNote} />
          )}

          {message.groundedness === "unconfirmed" && (
            <UnconfirmedBadge note={message.groundednessNote} />
          )}

          {message.groundedness === "unable_to_answer" && (
            <UnableToAnswerBadge note={message.groundednessNote} />
          )}

          {/* Citation Button */}
          {message.citation && (
            <div className="mt-2">
              <Citation
                citation={message.citation}
                onClick={onCitationClick}
              />
            </div>
          )}

          {/* Footer Actions */}
          <div
            className="flex items-center justify-between pt-3 mt-3 border-t text-[11px]"
            style={{
              borderColor: "var(--surface-border)",
              color: "var(--text-muted)",
            }}
          >
            <span>{message.timestamp}</span>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors cursor-pointer px-1 py-0.5 rounded"
                title="Copy response"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    <span className="text-emerald-500 font-medium">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
