"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FolderOpen,
  MessageSquareCode,
  ShieldCheck,
  BookOpen,
  FileSpreadsheet,
  Network,
  Cpu,
  Sparkles,
  LogOut,
  FileText,
  type LucideIcon,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeProvider";
import { useAuth } from "@/context/AuthContext";
import { listDocuments, type DocumentOut } from "@/lib/api";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

const workspaceItems: NavItem[] = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "My Documents", href: "/documents", icon: FolderOpen, badge: "3" },
  { label: "Study Chat", href: "/chat", icon: MessageSquareCode },
  { label: "Verification", href: "/verification", icon: ShieldCheck, badge: "94%" },
];

const libraryItems = [
  {
    id: "doc-1",
    name: "Data Mining Unit 1",
    code: "CS-701",
    icon: Cpu,
    href: "/chat?doc=doc-1",
  },
  {
    id: "doc-2",
    name: "Web Technology Notes",
    code: "CS-702",
    icon: FileSpreadsheet,
    href: "/chat?doc=doc-2",
  },
  {
    id: "doc-3",
    name: "Computer Networks Unit 2",
    code: "CS-703",
    icon: Network,
    href: "/chat?doc=doc-3",
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [documents, setDocuments] = useState<DocumentOut[]>([]);

  useEffect(() => {
    if (user) {
      listDocuments()
        .then((docs) => setDocuments(docs))
        .catch(() => {});
    }
  }, [user, pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const currentWorkspaceItems: NavItem[] = [
    { label: "Overview", href: "/", icon: LayoutDashboard },
    {
      label: "My Documents",
      href: "/documents",
      icon: FolderOpen,
      badge: documents.length > 0 ? String(documents.length) : undefined,
    },
    { label: "Study Chat", href: "/chat", icon: MessageSquareCode },
    { label: "Verification", href: "/verification", icon: ShieldCheck, badge: "94%" },
  ];

  return (
    <aside
      className="flex flex-col flex-shrink-0 w-64 h-full select-none transition-colors duration-200"
      style={{
        backgroundColor: "var(--bg-sidebar)",
        borderRight: "1px solid var(--surface-border)",
      }}
    >
      {/* Brand Header */}
      <div
        className="px-5 py-4.5 flex items-center justify-between"
        style={{ borderBottom: "1px solid var(--surface-border)" }}
      >
        <Link href="/" className="flex items-center gap-3 group">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105 shadow-sm"
            style={{
              backgroundColor: "var(--brand-olive)",
              color: "#FFFFFF",
            }}
          >
            <ShieldCheck className="w-5 h-5 text-white stroke-[2.2]" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="text-sm font-semibold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                EduTrust
              </span>
              <span
                className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                style={{
                  backgroundColor: "var(--brand-olive-subtle)",
                  color: "var(--brand-olive)",
                  border: "1px solid var(--surface-border)",
                }}
              >
                v2.0
              </span>
            </div>
            <p
              className="text-[11px] leading-tight truncate"
              style={{ color: "var(--text-secondary)" }}
            >
              Document-Grounded RAG
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 px-3 py-3.5 space-y-6 overflow-y-auto">
        {/* Workspace Group */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <span
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{
                color: "var(--text-muted)",
                letterSpacing: "0.06em",
              }}
            >
              Workspace
            </span>
          </div>

          <ul className="space-y-1">
            {currentWorkspaceItems.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;

              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 relative z-10"
                    style={{
                      color: active ? "var(--text-primary)" : "var(--text-secondary)",
                      backgroundColor: active ? "var(--surface-primary)" : "transparent",
                      boxShadow: active ? "var(--shadow-sm)" : "none",
                      border: active ? "1px solid var(--surface-border)" : "1px solid transparent",
                    }}
                  >
                    <Icon
                      className="w-4 h-4 flex-shrink-0 transition-colors"
                      style={{
                        color: active ? "var(--brand-olive)" : "var(--text-muted)",
                      }}
                    />
                    <span className="truncate">{item.label}</span>

                    {item.badge && (
                      <span
                        className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-md"
                        style={{
                          backgroundColor: active
                            ? "var(--brand-olive-subtle)"
                            : "var(--surface-highlight)",
                          color: active ? "var(--brand-olive)" : "var(--text-muted)",
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Course Library Group */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <span
              className="text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5"
              style={{
                color: "var(--text-muted)",
                letterSpacing: "0.06em",
              }}
            >
              <BookOpen className="w-3 h-3" />
              Course Library
            </span>
            <span
              className="text-[10px] font-mono"
              style={{ color: "var(--text-muted)" }}
            >
              {documents.length > 0 ? `${documents.length} Active` : "0 Active"}
            </span>
          </div>

          <ul className="space-y-1">
            {documents.length > 0 ? (
              documents.slice(0, 5).map((doc) => (
                <li key={doc.id}>
                  <Link
                    href={`/chat?doc=${doc.id}`}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all duration-150 hover:bg-black/5 dark:hover:bg-white/5 group"
                    style={{
                      color: "var(--text-secondary)",
                    }}
                  >
                    <div
                      className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
                      style={{
                        backgroundColor: "var(--surface-highlight)",
                        color: "var(--text-primary)",
                      }}
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium group-hover:text-[var(--text-primary)]">
                        {doc.name}
                      </p>
                      <p
                        className="text-[10px] truncate"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {doc.subject} · {doc.pages}p
                      </p>
                    </div>
                  </Link>
                </li>
              ))
            ) : (
              <li className="px-3 py-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                No documents uploaded yet
              </li>
            )}
          </ul>
        </div>

        {/* Verification Guarantee Notice */}
        <div
          className="p-3 rounded-xl border transition-colors"
          style={{
            backgroundColor: "var(--brand-olive-subtle)",
            borderColor: "var(--surface-border)",
          }}
        >
          <div className="flex items-start gap-2">
            <Sparkles
              className="w-4 h-4 flex-shrink-0 mt-0.5"
              style={{ color: "var(--brand-olive)" }}
            />
            <div>
              <p
                className="text-xs font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Grounded Guarantee
              </p>
              <p
                className="text-[11px] mt-0.5 leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                Every answer displays citations or warns when ungrounded.
              </p>
            </div>
          </div>
        </div>
      </nav>

      {/* Bottom Profile & Theme Control */}
      <div
        className="p-3 space-y-2.5"
        style={{ borderTop: "1px solid var(--surface-border)" }}
      >
        {/* Theme Toggle Strip */}
        <div className="flex items-center justify-between px-1">
          <span
            className="text-[11px] font-medium"
            style={{ color: "var(--text-muted)" }}
          >
            Theme
          </span>
          <ThemeToggle compact />
        </div>

        {/* User Card with Logout */}
        <div
          className="flex items-center gap-2.5 p-2 rounded-xl transition-colors"
          style={{
            backgroundColor: "var(--surface-primary)",
            border: "1px solid var(--surface-border)",
          }}
        >
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-sm"
            style={{
              backgroundColor: "var(--brand-olive)",
              color: "#FFFFFF",
            }}
          >
            {(user?.name?.[0] || "U").toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className="text-xs font-semibold truncate"
              style={{ color: "var(--text-primary)" }}
            >
              {user?.name || "Student"}
            </p>
            <p
              className="text-[10px] truncate"
              style={{ color: "var(--text-muted)" }}
            >
              {user?.email || "Academic Workspace"}
            </p>
          </div>
          <button
            onClick={logout}
            title="Log Out"
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            style={{ color: "var(--text-muted)" }}
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
