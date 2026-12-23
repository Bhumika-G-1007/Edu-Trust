"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import PageTransition from "@/components/layout/PageTransition";
import { useAuth } from "@/context/AuthContext";

const AUTH_ROUTES = ["/login", "/signup"];

export default function AuthShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isLoading } = useAuth();
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  // Show full-page auth layout for /login and /signup
  if (isAuthRoute) {
    return <>{children}</>;
  }

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "var(--bg-app)" }}
      >
        <div
          className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: "var(--brand-olive)" }}
        />
      </div>
    );
  }

  // Authenticated shell with sidebar
  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{
        backgroundColor: "var(--bg-app)",
        color: "var(--text-primary)",
      }}
    >
      <Sidebar />
      <main
        className="flex-1 flex flex-col min-w-0 overflow-y-auto"
        style={{ backgroundColor: "var(--bg-app)" }}
      >
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  );
}
