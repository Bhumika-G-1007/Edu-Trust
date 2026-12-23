/**
 * EduTrust API client — talks to the FastAPI backend on port 8000.
 * All pages import from here; swap the BASE_URL for production.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ─── Types ────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: UserProfile;
}

export interface DocumentOut {
  id: string;
  name: string;
  pages: number;
  size: string;
  subject: string;
  status: "processing" | "ready" | "error";
  error_message?: string;
  uploadedAt: string;
  chunk_count: number;
}

export interface CitationOut {
  documentId: string;
  documentName: string;
  page: number;
  excerpt: string;
}

export interface MessageOut {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  groundedness?: "confirmed" | "unconfirmed" | "partial";
  groundedness_note?: string;
  citation?: CitationOut;
  similarity_score?: number;
}

export interface ChatSessionOut {
  id: string;
  title: string;
  document_id: string;
  document_name: string;
  updated_at: string;
}

export interface StatsOut {
  documents_count: number;
  questions_asked: number;
  verified_answers: number;
  grounding_rate: number;
}

export interface RecentActivity {
  id: string;
  query: string;
  doc: string;
  status: string;
  time: string;
}

// ─── Storage helpers ───────────────────────────────────────────

const TOKEN_KEY = "edutrust_token";
const USER_KEY = "edutrust_user";

export function saveAuth(token: string, user: UserProfile) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearAuth() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

// ─── Core fetch wrapper ────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  auth = true
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  // Don't set Content-Type for FormData (browser sets it with boundary)
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    let detail = `Request failed: ${res.status}`;
    try {
      const err = await res.json();
      detail = err.detail || detail;
    } catch {}
    throw new Error(detail);
  }

  return res.json() as Promise<T>;
}

// ─── Auth API ─────────────────────────────────────────────────

export async function signup(name: string, email: string, password: string): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  }, false);
  saveAuth(data.access_token, data.user);
  return data;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  // FastAPI OAuth2 expects form data
  const form = new URLSearchParams({ username: email, password });
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Invalid email or password.");
  }
  const data: AuthResponse = await res.json();
  saveAuth(data.access_token, data.user);
  return data;
}

export function logout() {
  clearAuth();
}

export async function getMe(): Promise<UserProfile> {
  return apiFetch<UserProfile>("/api/auth/me");
}

// ─── Documents API ────────────────────────────────────────────

export async function listDocuments(): Promise<DocumentOut[]> {
  return apiFetch<DocumentOut[]>("/api/documents");
}

export async function getDocument(id: string): Promise<DocumentOut> {
  return apiFetch<DocumentOut>(`/api/documents/${id}`);
}

export async function uploadDocument(file: File, subject: string): Promise<DocumentOut> {
  const form = new FormData();
  form.append("file", file);
  form.append("subject", subject);
  return apiFetch<DocumentOut>("/api/documents/upload", {
    method: "POST",
    body: form,
  });
}

export interface DocumentPagesOut {
  id: string;
  name: string;
  total_pages: number;
  pages: Array<{ page: number; text: string }>;
}

export async function getDocumentPages(id: string): Promise<DocumentPagesOut> {
  return apiFetch<DocumentPagesOut>(`/api/documents/${id}/pages`);
}

export function getDocumentFileUrl(id: string): string {
  const token = getToken();
  return `${BASE_URL}/api/documents/${id}/file${token ? `?token=${encodeURIComponent(token)}` : ""}`;
}

export async function deleteDocument(id: string): Promise<void> {
  await apiFetch<void>(`/api/documents/${id}`, { method: "DELETE" });
}

// ─── Stats & Activity ─────────────────────────────────────────

export async function getStats(): Promise<StatsOut> {
  return apiFetch<StatsOut>("/api/stats");
}

export async function getRecentActivity(): Promise<RecentActivity[]> {
  return apiFetch<RecentActivity[]>("/api/activity");
}

// ─── Chat API ─────────────────────────────────────────────────

export async function listSessions(): Promise<ChatSessionOut[]> {
  return apiFetch<ChatSessionOut[]>("/api/sessions");
}

export async function getSessionMessages(sessionId: string): Promise<MessageOut[]> {
  return apiFetch<MessageOut[]>(`/api/sessions/${sessionId}/messages`);
}

export async function askQuestion(
  documentId: string,
  question: string,
  sessionId?: string
): Promise<{ session_id: string; message: MessageOut }> {
  return apiFetch<{ session_id: string; message: MessageOut }>("/api/ask", {
    method: "POST",
    body: JSON.stringify({ document_id: documentId, question, session_id: sessionId }),
  });
}

// ─── Health check ─────────────────────────────────────────────

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE_URL}/api/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}
