"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function AuthCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";

  const { login, signup } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (searchParams.get("mode") === "signup") {
      setMode("signup");
    }
  }, [searchParams]);

  const switchMode = (newMode: "login" | "signup") => {
    setMode(newMode);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    if (mode === "signup") {
      if (!name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }

      setLoading(true);
      try {
        await signup(name.trim(), email.trim(), password);
        setSuccess("Account created successfully! Redirecting to workspace...");
        setTimeout(() => {
          router.replace("/");
        }, 500);
      } catch (err: any) {
        setError(err.message || "Failed to create account. Please try again.");
      } finally {
        setLoading(false);
      }
    } else {
      // Login mode
      setLoading(true);
      try {
        await login(email.trim(), password);
        setSuccess("Signed in successfully! Redirecting...");
        setTimeout(() => {
          router.replace("/");
        }, 300);
      } catch (err: any) {
        setError(err.message || "Invalid email or password.");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 selection:bg-[#687052]/20"
      style={{ backgroundColor: "var(--bg-app)" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 mb-6 justify-center">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm"
            style={{ backgroundColor: "var(--brand-olive)", color: "#fff" }}
          >
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold leading-none" style={{ color: "var(--text-primary)" }}>
                EduTrust
              </span>
              <span
                className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full border"
                style={{
                  backgroundColor: "var(--brand-olive-subtle)",
                  borderColor: "var(--surface-border)",
                  color: "var(--brand-olive)",
                }}
              >
                v2.0
              </span>
            </div>
            <p className="text-[11px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
              Reliable RAG Study Assistant
            </p>
          </div>
        </div>

        {/* Auth Card Container */}
        <div
          className="rounded-2xl border p-7 sm:p-8"
          style={{
            backgroundColor: "var(--surface-primary)",
            borderColor: "var(--surface-border)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          {/* Mode Switcher Tabs */}
          <div
            className="grid grid-cols-2 p-1 rounded-xl mb-6 border"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--surface-border)",
            }}
          >
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
              style={{
                backgroundColor: mode === "login" ? "var(--surface-primary)" : "transparent",
                color: mode === "login" ? "var(--text-primary)" : "var(--text-secondary)",
                boxShadow: mode === "login" ? "var(--shadow-sm)" : "none",
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className="py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
              style={{
                backgroundColor: mode === "signup" ? "var(--surface-primary)" : "transparent",
                color: mode === "signup" ? "var(--text-primary)" : "var(--text-secondary)",
                boxShadow: mode === "signup" ? "var(--shadow-sm)" : "none",
              }}
            >
              Create Account
            </button>
          </div>

          <div className="mb-5">
            <h1 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
              {mode === "login" ? "Sign in to EduTrust" : "Create your student account"}
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
              {mode === "login"
                ? "Enter your credentials to access your course materials and study chat."
                : "Register with your details to upload course notes and verify answers."}
            </p>
          </div>

          {/* Feedback Alerts */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-start gap-2.5 p-3 rounded-xl mb-4 text-xs border"
                style={{
                  backgroundColor: "var(--status-unconfirmed-bg)",
                  borderColor: "var(--status-unconfirmed-border)",
                  color: "var(--status-unconfirmed)",
                }}
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span className="leading-snug">{error}</span>
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2.5 p-3 rounded-xl mb-4 text-xs border"
                style={{
                  backgroundColor: "var(--status-verified-bg)",
                  borderColor: "var(--status-verified-border)",
                  color: "var(--status-verified)",
                }}
              >
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{success}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Field (Sign Up Only) */}
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-primary)" }}>
                  Full Name
                </label>
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-xl border focus-within:ring-2 focus-within:ring-[var(--brand-olive)] transition-all"
                  style={{
                    backgroundColor: "var(--surface-secondary)",
                    borderColor: "var(--surface-border)",
                  }}
                >
                  <User className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--text-muted)" }} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Bhumika Sharma"
                    className="w-full bg-transparent outline-none text-xs"
                    style={{ color: "var(--text-primary)" }}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-primary)" }}>
                Email Address
              </label>
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-xl border focus-within:ring-2 focus-within:ring-[var(--brand-olive)] transition-all"
                style={{
                  backgroundColor: "var(--surface-secondary)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <Mail className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--text-muted)" }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@college.edu"
                  className="w-full bg-transparent outline-none text-xs"
                  style={{ color: "var(--text-primary)" }}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                  Password
                </label>
                {mode === "signup" && (
                  <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                    Min. 6 characters
                  </span>
                )}
              </div>
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-xl border focus-within:ring-2 focus-within:ring-[var(--brand-olive)] transition-all"
                style={{
                  backgroundColor: "var(--surface-secondary)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <Lock className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--text-muted)" }} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent outline-none text-xs"
                  style={{ color: "var(--text-primary)" }}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ color: "var(--text-muted)" }}
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-60 cursor-pointer shadow-sm"
              style={{ backgroundColor: "var(--brand-olive)", color: "#FFFFFF" }}
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{mode === "login" ? "Sign In to EduTrust" : "Create Account & Get Started"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Helper */}
          {mode === "login" && (
            <div
              className="mt-5 p-3 rounded-xl border text-[11px] leading-relaxed select-none"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--surface-border)",
              }}
            >
              <div className="flex items-center gap-1.5 font-medium mb-1" style={{ color: "var(--text-primary)" }}>
                <Sparkles className="w-3 h-3" style={{ color: "var(--brand-olive)" }} />
                <span>Demo Student Login:</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span style={{ color: "var(--text-secondary)" }}>
                  bhumika@test.edu · password123
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("bhumika@test.edu");
                    setPassword("password123");
                  }}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded border hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  style={{
                    color: "var(--brand-olive)",
                    borderColor: "var(--surface-border)",
                    backgroundColor: "var(--surface-primary)",
                  }}
                >
                  Fill credentials
                </button>
              </div>
            </div>
          )}

          {/* Bottom Switch Link */}
          <div className="text-center text-xs mt-5 pt-4 border-t" style={{ borderColor: "var(--surface-border)" }}>
            {mode === "login" ? (
              <p style={{ color: "var(--text-secondary)" }}>
                Don&apos;t have an account yet?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="font-semibold underline cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ color: "var(--brand-olive)" }}
                >
                  Create new account
                </button>
              </p>
            ) : (
              <p style={{ color: "var(--text-secondary)" }}>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-semibold underline cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ color: "var(--brand-olive)" }}
                >
                  Sign in instead
                </button>
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <AuthCard />
    </Suspense>
  );
}
