"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  FileText,
  ShieldCheck,
  Plus,
  Search,
  BookOpen,
  ChevronDown,
  Copy,
  UploadCloud,
  Check,
} from "lucide-react";
import TopHeader from "@/components/layout/TopHeader";
import ChatMessage from "@/components/chat/ChatMessage";
import DocumentViewerModal from "@/components/documents/DocumentViewerModal";
import RetrievalIndicator from "@/components/chat/RetrievalIndicator";
import UploadModal from "@/components/upload/UploadModal";
import type {
  ChatMessage as ChatMessageType,
  Citation,
  Document,
} from "@/data/mockData";
import {
  listDocuments,
  listSessions,
  getSessionMessages,
  askQuestion,
  type ChatSessionOut,
} from "@/lib/api";

const nowTime = () =>
  new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

const generateId = () => `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`;

function ChatContent() {
  const searchParams = useSearchParams();
  const paramDocId = searchParams.get("doc") || searchParams.get("docId");
  const paramQuery = searchParams.get("q");

  const [availableDocs, setAvailableDocs] = useState<Document[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isRetrieving, setIsRetrieving] = useState(false);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [strictMode, setStrictMode] = useState(true);
  const [sessionSearch, setSessionSearch] = useState("");
  const [inspectDoc, setInspectDoc] = useState<Document | null>(null);
  const [inspectPage, setInspectPage] = useState<number>(1);
  const [showDocViewer, setShowDocViewer] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | undefined>(undefined);
  const [sessions, setSessions] = useState<ChatSessionOut[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load real documents and sessions on mount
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
          setAvailableDocs(formatted);
          if (paramDocId) {
            const found = formatted.find((d) => d.id === paramDocId);
            if (found) {
              setSelectedDoc(found);
            } else {
              setSelectedDoc(formatted[0]);
            }
          } else {
            setSelectedDoc(formatted[0]);
          }
        } else {
          setAvailableDocs([]);
          setSelectedDoc(null);
        }
      })
      .catch(() => {
        setAvailableDocs([]);
        setSelectedDoc(null);
      });

    listSessions()
      .then((sess) => {
        if (sess) setSessions(sess);
      })
      .catch(() => {});
  }, [paramDocId]);

  // If search query is passed in URL, auto-populate
  useEffect(() => {
    if (paramQuery && !inputValue) {
      setInputValue(paramQuery);
    }
  }, [paramQuery]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isRetrieving]);

  const handleDocSelect = (doc: Document) => {
    setSelectedDoc(doc);
    setCurrentSessionId(undefined);
    setMessages([]);
    setActiveCitation(null);
  };

  const handleSessionSelect = async (sess: ChatSessionOut) => {
    setCurrentSessionId(sess.id);
    const doc = availableDocs.find((d) => d.id === sess.document_id);
    if (doc) setSelectedDoc(doc);

    try {
      const serverMsgs = await getSessionMessages(sess.id);
      if (serverMsgs && serverMsgs.length > 0) {
        setMessages(
          serverMsgs.map((m) => ({
            id: m.id,
            role: m.role as any,
            content: m.content,
            timestamp: m.timestamp,
            groundedness: m.groundedness as any,
            groundednessNote: m.groundedness_note,
            similarityScore: m.similarity_score,
            citation: m.citation,
          }))
        );
      }
    } catch {}
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isRetrieving || !selectedDoc) return;

    const userMsg: ChatMessageType = {
      id: generateId(),
      role: "user",
      content: text,
      timestamp: nowTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsRetrieving(true);

    try {
      const res = await askQuestion(selectedDoc.id, text, currentSessionId);
      setCurrentSessionId(res.session_id);
      const asst = res.message;
      const formattedAssistantMsg: ChatMessageType = {
        id: asst.id,
        role: "assistant",
        content: asst.content,
        timestamp: asst.timestamp,
        groundedness: asst.groundedness as any,
        groundednessNote: asst.groundedness_note,
        similarityScore: asst.similarity_score,
        citation: asst.citation
          ? {
              documentId: asst.citation.documentId || selectedDoc.id,
              documentName: asst.citation.documentName || selectedDoc.name,
              page: asst.citation.page,
              excerpt: asst.citation.excerpt,
            }
          : undefined,
      };

      setMessages((prev) => [...prev, formattedAssistantMsg]);

      if (asst.citation) {
        setActiveCitation({
          documentId: asst.citation.documentId || selectedDoc.id,
          documentName: asst.citation.documentName || selectedDoc.name,
          page: asst.citation.page,
          excerpt: asst.citation.excerpt,
        });
      }

      listSessions().then(setSessions).catch(() => {});
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "assistant",
          content: err.message || "Failed to generate answer. Please check backend connection.",
          timestamp: nowTime(),
          groundedness: "unconfirmed",
          groundednessNote: "Backend communication error or document still indexing.",
        },
      ]);
    } finally {
      setIsRetrieving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCitationClick = (citation: Citation) => {
    setActiveCitation(citation);
    const targetDoc =
      availableDocs.find((d) => d.id === citation.documentId || d.name === citation.documentName) ||
      selectedDoc;
    if (targetDoc) {
      setInspectDoc(targetDoc);
      setInspectPage(citation.page || 1);
      setShowDocViewer(true);
    }
  };

  const handleDocumentUploaded = (newDoc: Document) => {
    setAvailableDocs((prev) => [newDoc, ...prev]);
    setSelectedDoc(newDoc);
    setMessages([]);
    setActiveCitation(null);
  };

  // Filter sessions
  const filteredSessions = sessions.filter(
    (s) =>
      s.title.toLowerCase().includes(sessionSearch.toLowerCase()) ||
      s.document_name.toLowerCase().includes(sessionSearch.toLowerCase())
  );

  // Latest citation & score in current conversation
  const latestAssistantMessage = [...messages].reverse().find((m) => m.role === "assistant");
  const latestScore = latestAssistantMessage?.similarityScore
    ? Math.round(latestAssistantMessage.similarityScore * 100)
    : null;

  const currentCitation =
    activeCitation ||
    [...messages].reverse().find((m) => m.citation)?.citation ||
    null;

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top Header */}
      <TopHeader
        title="Study Chat"
        subtitle={
          selectedDoc
            ? `Asking questions from ${selectedDoc.name}`
            : "Upload course notes to start asking grounded questions"
        }
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Column 1: Left Chat Session Rail */}
        <aside
          className="hidden md:flex flex-col w-64 border-r flex-shrink-0 transition-colors"
          style={{
            backgroundColor: "var(--bg-sidebar)",
            borderColor: "var(--surface-border)",
          }}
        >
          {/* New Chat Button & Search */}
          <div className="p-3 space-y-2 border-b" style={{ borderColor: "var(--surface-border)" }}>
            <button
              onClick={() => {
                setMessages([]);
                setInputValue("");
                setCurrentSessionId(undefined);
                setActiveCitation(null);
              }}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold shadow-xs transition-all hover:brightness-105 cursor-pointer"
              style={{
                backgroundColor: "var(--surface-primary)",
                borderColor: "var(--surface-border)",
                borderWidth: "1px",
                color: "var(--text-primary)",
              }}
            >
              <Plus className="w-3.5 h-3.5" style={{ color: "var(--brand-olive)" }} />
              <span>New Question</span>
            </button>

            {sessions.length > 0 && (
              <div
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs"
                style={{
                  backgroundColor: "var(--surface-primary)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <Search className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
                <input
                  type="text"
                  placeholder="Filter sessions..."
                  value={sessionSearch}
                  onChange={(e) => setSessionSearch(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs"
                  style={{ color: "var(--text-primary)" }}
                />
              </div>
            )}
          </div>

          {/* Session List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <p
              className="text-[10px] font-semibold uppercase px-2 py-1"
              style={{ color: "var(--text-muted)", letterSpacing: "0.05em" }}
            >
              Recent Questions
            </p>

            {filteredSessions.length > 0 ? (
              filteredSessions.map((sess) => {
                const isActive = currentSessionId === sess.id;
                return (
                  <button
                    key={sess.id}
                    onClick={() => handleSessionSelect(sess)}
                    className="w-full text-left p-2.5 rounded-xl text-xs transition-all cursor-pointer block"
                    style={{
                      backgroundColor: isActive ? "var(--surface-primary)" : "transparent",
                      borderColor: isActive ? "var(--surface-border)" : "transparent",
                      borderWidth: "1px",
                      boxShadow: isActive ? "var(--shadow-sm)" : "none",
                    }}
                  >
                    <p
                      className="font-semibold truncate leading-snug"
                      style={{
                        color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                      }}
                    >
                      {sess.title}
                    </p>
                    <div
                      className="flex items-center justify-between text-[10px] mt-1"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <span className="truncate max-w-[120px]">{sess.document_name}</span>
                      <span className="font-mono">{sess.updated_at}</span>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-4 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                No saved conversations yet.
              </div>
            )}
          </div>

          {/* Grounding Mode info */}
          <div className="p-3 border-t text-[11px]" style={{ borderColor: "var(--surface-border)", color: "var(--text-secondary)" }}>
            <div className="flex items-center gap-1.5 font-medium mb-1">
              <ShieldCheck className="w-3.5 h-3.5" style={{ color: "var(--brand-olive)" }} />
              <span>Grounded Mode</span>
            </div>
            <p className="text-[10px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Responses are strictly anchored to your uploaded notes.
            </p>
          </div>
        </aside>

        {/* Column 2: Center Conversation Area */}
        <main
          className="flex-1 flex flex-col min-w-0 overflow-hidden"
          style={{ backgroundColor: "var(--bg-app)" }}
        >
          {/* Active Context Header */}
          <div
            className="px-6 py-3 border-b flex items-center justify-between flex-shrink-0 backdrop-blur-md"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--surface-border)",
            }}
          >
            {/* Active Document Selector */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" style={{ color: "var(--brand-olive)" }} />
                <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  Active Document:
                </span>
              </div>

              {availableDocs.length > 0 && selectedDoc ? (
                <div className="relative">
                  <select
                    value={selectedDoc.id}
                    onChange={(e) => {
                      const d = availableDocs.find((doc) => doc.id === e.target.value);
                      if (d) handleDocSelect(d);
                    }}
                    className="appearance-none text-xs font-medium pl-2.5 pr-7 py-1.5 rounded-xl border cursor-pointer outline-none transition-colors"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: "var(--surface-border)",
                      color: "var(--text-primary)",
                    }}
                  >
                    {availableDocs.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} ({doc.pages} pages)
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
                </div>
              ) : (
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                  None uploaded
                </span>
              )}
            </div>

            {/* Right Controls: Strict Toggle & Dock Toggle */}
            <div className="flex items-center gap-3">
              <div
                className="flex items-center gap-2 px-2.5 py-1 rounded-xl border text-xs"
                style={{
                  backgroundColor: strictMode ? "var(--status-verified-bg)" : "var(--surface-secondary)",
                  borderColor: strictMode ? "var(--status-verified-border)" : "var(--surface-border)",
                  color: strictMode ? "var(--status-verified)" : "var(--text-secondary)",
                }}
              >
                <span className={`w-2 h-2 rounded-full ${strictMode ? "bg-emerald-500" : "bg-zinc-400"}`} />
                <button
                  onClick={() => setStrictMode(!strictMode)}
                  className="font-medium cursor-pointer"
                >
                  {strictMode ? "Strict Grounding: ON" : "Assisted Mode"}
                </button>
              </div>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
            {!selectedDoc || availableDocs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto p-6">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-xs"
                  style={{
                    backgroundColor: "var(--brand-olive-subtle)",
                    color: "var(--brand-olive)",
                  }}
                >
                  <BookOpen className="w-7 h-7" />
                </div>
                <h3 className="text-base font-semibold mb-1.5" style={{ color: "var(--text-primary)" }}>
                  No Notes Uploaded Yet
                </h3>
                <p className="text-xs leading-relaxed mb-5" style={{ color: "var(--text-secondary)" }}>
                  Upload your syllabus or lecture PDF notes to ask questions with real page citations.
                </p>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer shadow-xs"
                  style={{ backgroundColor: "var(--brand-olive)" }}
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload PDF Notes</span>
                </button>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto p-6">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3 shadow-xs"
                  style={{
                    backgroundColor: "var(--brand-olive-subtle)",
                    color: "var(--brand-olive)",
                  }}
                >
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                  Ask anything from {selectedDoc.name}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  Type your question below. Answers will be verified with exact page numbers and quotes from your document.
                </p>
              </div>
            ) : null}

            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                onCitationClick={handleCitationClick}
              />
            ))}

            {isRetrieving && (
              <RetrievalIndicator documentName={selectedDoc?.name || "document"} />
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Input Bar */}
          <div
            className="p-4 sm:p-5 border-t flex-shrink-0"
            style={{
              backgroundColor: "var(--surface-primary)",
              borderColor: "var(--surface-border)",
            }}
          >
            {/* Textarea Input Container */}
            <div
              className="flex items-end gap-2 p-2.5 pl-4 rounded-2xl border transition-all duration-200 focus-within:ring-2 focus-within:ring-[var(--brand-olive)]"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--surface-border)",
              }}
            >
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={!selectedDoc || isRetrieving}
                placeholder={
                  selectedDoc
                    ? `Ask anything about ${selectedDoc.name}...`
                    : "Upload a document to ask questions..."
                }
                rows={1}
                className="flex-1 bg-transparent text-xs sm:text-sm resize-none outline-none max-h-32 min-h-[24px] disabled:opacity-50"
                style={{ color: "var(--text-primary)" }}
              />

              <button
                onClick={() => handleSend()}
                disabled={!inputValue.trim() || isRetrieving || !selectedDoc}
                className="w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                style={{
                  backgroundColor: "var(--brand-olive)",
                  color: "#FFFFFF",
                }}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] mt-2 px-1" style={{ color: "var(--text-muted)" }}>
              <span>Press <strong>Enter</strong> to send · <strong>Shift+Enter</strong> for newline</span>
              <span className="font-mono">RAG STATUS: GROUNDED</span>
            </div>
          </div>
        </main>

      </div>

      {/* PDF Inspection Viewer Modal (opens directly to cited page) */}
      {showDocViewer && inspectDoc && (
        <DocumentViewerModal
          document={inspectDoc}
          initialPage={inspectPage}
          onClose={() => setShowDocViewer(false)}
        />
      )}

      {/* Upload Modal */}
      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onDocumentUploaded={handleDocumentUploaded}
      />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense>
      <ChatContent />
    </Suspense>
  );
}
