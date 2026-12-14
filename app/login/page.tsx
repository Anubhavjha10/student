"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Lock,
  Mail,
  Menu,
  X,
} from "lucide-react";
import { usePlatform } from "@/lib/context/PlatformContext";
import { mainSiteHref } from "@/lib/config/portal-config";
import {
  DesktopEducationalBackdrop,
  MobileEducationalBackdrop,
} from "@/components/auth/LoginVisualBackdrop";

interface LoginFormCardProps {
  identifier: string;
  onIdentifierChange: (val: string) => void;
  password: string;
  onPasswordChange: (val: string) => void;
  showPassword: boolean;
  onTogglePassword: () => void;
  rememberMe: boolean;
  onRememberMeChange: (val: boolean) => void;
  error: string;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  safeRedirect: string;
  compact?: boolean;
}

function LoginFormCard({
  identifier,
  onIdentifierChange,
  password,
  onPasswordChange,
  showPassword,
  onTogglePassword,
  rememberMe,
  onRememberMeChange,
  error,
  submitting,
  onSubmit,
  safeRedirect,
  compact = false,
}: LoginFormCardProps) {
  return (
    <div
      className={`w-full bg-white text-[#0B1C39] ${
        compact
          ? "rounded-[22px] p-5 sm:p-6 space-y-3.5 shadow-[0_20px_50px_rgba(2,8,23,0.55)]"
          : "rounded-[28px] p-7 xl:p-9 space-y-5 shadow-[0_28px_80px_rgba(2,8,23,0.58)]"
      }`}
    >
      <div>
        <span
          className={`inline-block font-extrabold uppercase tracking-wider text-[#0D5EF4] bg-[#EBF3FF] rounded-full ${
            compact ? "text-[10px] px-2.5 py-1" : "text-[11px] px-3 py-1"
          }`}
        >
          Student Login
        </span>
        <h2
          className={`font-extrabold text-[#0B1C39] tracking-tight ${
            compact ? "mt-2 text-[22px]" : "mt-3 text-[28px]"
          }`}
        >
          Welcome Back
        </h2>
        <p
          className={`text-[#5C6B7F] ${
            compact ? "mt-0.5 text-xs" : "mt-1 text-[13px]"
          }`}
        >
          Sign in with your email or mobile number to continue.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className={compact ? "space-y-3" : "space-y-4"}
        noValidate
      >
        <div>
          <label className="block text-xs font-bold text-[#0B1C39] mb-1.5">
            Email or Mobile Number
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => onIdentifierChange(e.target.value)}
              placeholder="student@example.com or 10-digit mobile"
              className={`w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-4 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors ${
                compact ? "py-2.5" : "py-2.5 xl:py-3"
              }`}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0B1C39] mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Enter your password"
              className={`w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-11 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors ${
                compact ? "py-2.5" : "py-2.5 xl:py-3"
              }`}
            />
            <button
              type="button"
              onClick={onTogglePassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1C39] p-1"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-0.5">
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#5C6B7F] font-medium">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => onRememberMeChange(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#0D5EF4] rounded"
            />
            <span>Keep me signed in</span>
          </label>

          <Link
            href="/forgot-password"
            className="font-bold text-[#0D5EF4] hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`w-full flex items-center justify-center gap-2 bg-[#0B57F0] hover:bg-[#0947C8] disabled:opacity-60 text-white text-sm font-bold rounded-xl shadow-[0_10px_24px_rgba(11,87,240,0.3)] transition-all ${
            compact ? "py-3" : "py-3.5"
          }`}
        >
          <span>
            {submitting ? "Signing In..." : "Login to Student Portal"}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div
        className={`border-t border-slate-100 text-center text-[#5C6B7F] ${
          compact ? "pt-3 text-xs" : "pt-4 text-xs sm:text-[13px]"
        }`}
      >
        New to DualEdge Careers?{" "}
        <Link
          href={
            safeRedirect
              ? `/signup?redirect=${encodeURIComponent(safeRedirect)}`
              : "/signup"
          }
          className="font-bold text-[#0D5EF4] hover:underline"
        >
          Create Student Account
        </Link>
      </div>
    </div>
  );
}

function LoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect") ?? "";
  const safeRedirect = (() => {
    if (!redirectParam) return "";
    if (redirectParam.startsWith("/") && !redirectParam.startsWith("//")) {
      return redirectParam;
    }
    try {
      const parsed = new URL(redirectParam);
      if (
        (parsed.protocol === "https:" || parsed.protocol === "http:") &&
        (parsed.hostname === "dualedgecareers.com" ||
          parsed.hostname === "students.dualedgecareers.com" ||
          parsed.hostname === "localhost")
      ) {
        return parsed.toString();
      }
    } catch {
      // Invalid URL
    }
    return "";
  })();
  const { loginWithBackend } = usePlatform();
  const [submitting, setSubmitting] = useState(false);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setError("Please enter your email or mobile number and password.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const { backendRole } = await loginWithBackend({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });
      if (safeRedirect) {
        if (
          safeRedirect.startsWith("http://") ||
          safeRedirect.startsWith("https://")
        ) {
          window.location.href = safeRedirect;
        } else {
          router.push(safeRedirect);
        }
      } else if (backendRole === "STUDENT") {
        router.push("/student/dashboard");
      } else {
        window.location.href = mainSiteHref("/admin/dashboard");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Invalid email, mobile number, or password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* =====================================================================
          1. DESKTOP / PC SPLIT-SCREEN VIEW (>= 1024px)
      ====================================================================== */}
      <div
        data-testid="login-desktop-view"
        className="hidden lg:flex relative h-screen w-screen overflow-hidden flex-col justify-between bg-[#020C1E] text-white"
      >
        <DesktopEducationalBackdrop />

        {/* Desktop Top Navigation Row */}
        <header className="relative z-20 w-full flex items-center justify-between px-8 xl:px-14 pt-6">
          <a
            href={mainSiteHref("/")}
            className="inline-flex items-center gap-2.5 bg-white rounded-full px-4 py-1.5 shadow-[0_10px_28px_rgba(2,10,24,0.45)]"
          >
            <div className="relative w-8 h-8 shrink-0">
              <Image
                src="/DEC-logo.png"
                alt="DualEdge Careers Logo"
                fill
                sizes="32px"
                className="object-contain"
                priority
              />
            </div>
            <div className="leading-tight pr-1">
              <div className="text-[13px] font-extrabold text-[#0B1C39]">
                DualEdge Careers
              </div>
              <div className="text-[11px] font-bold text-[#0D5EF4]">
                Student Portal
              </div>
            </div>
          </a>

          <a
            href={mainSiteHref("/")}
            className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold text-slate-200 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </a>
        </header>

        {/* Desktop Split Content: Left (~45%) Editorial + Right (~55%) Login Card */}
        <main className="relative z-10 flex-1 w-full flex items-center px-8 xl:px-14">
          {/* Left Section (~45% width) */}
          <section className="w-[43%] xl:w-[44%] pr-4 xl:pr-8 flex flex-col justify-center">
            <div className="inline-flex self-start items-center rounded-full border border-white/25 bg-white/[0.06] px-4 py-1.5 text-[11px] font-bold tracking-[0.12em] uppercase text-slate-100">
              Zero Missed Opportunities
            </div>

            <h1 className="mt-5 text-[1.95rem] xl:text-[2.25rem] 2xl:text-[2.65rem] font-extrabold leading-[1.14] tracking-tight text-white max-w-[420px] 2xl:max-w-[490px]">
              Sign in to attempt{" "}
              <span className="text-[#FACC15]">mock tests</span> &amp; track your
              admissions.
            </h1>

            <p className="mt-4 text-sm xl:text-[15px] text-slate-300 leading-relaxed max-w-[410px] 2xl:max-w-[455px]">
              Access your unlocked Engineering &amp; Medical test papers, instant
              scorecards, enrolled courses, and counseling milestones in one
              place.
            </p>

            <div className="mt-6 space-y-3.5 text-xs xl:text-[14px] text-slate-100">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 xl:w-[18px] xl:h-[18px] text-emerald-400 shrink-0" />
                <span>Fullscreen CBT mock tests with instant explanations</span>
              </div>
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 xl:w-[18px] xl:h-[18px] text-sky-400 shrink-0" />
                <span>All purchased courses, tests &amp; orders synced</span>
              </div>
              <div className="flex items-center gap-3">
                <Award className="w-4 h-4 xl:w-[18px] xl:h-[18px] text-[#FACC15] shrink-0" />
                <span>Real-time application &amp; counseling status tracking</span>
              </div>
            </div>
          </section>

          {/* Right Section (~55% width) */}
          <section className="w-[57%] xl:w-[56%] flex items-center justify-end xl:justify-center pl-12 xl:pl-28 2xl:pl-24">
            <div className="w-full max-w-[420px] xl:max-w-[435px]">
              <LoginFormCard
                identifier={identifier}
                onIdentifierChange={setIdentifier}
                password={password}
                onPasswordChange={setPassword}
                showPassword={showPassword}
                onTogglePassword={() => setShowPassword((prev) => !prev)}
                rememberMe={rememberMe}
                onRememberMeChange={setRememberMe}
                error={error}
                submitting={submitting}
                onSubmit={handleLogin}
                safeRedirect={safeRedirect}
              />
            </div>
          </section>
        </main>

        {/* Desktop Bottom Helpline Row */}
        <footer className="relative z-10 w-full px-8 xl:px-14 pb-6 flex items-center gap-2 text-xs xl:text-[13px] text-slate-300">
          <Headphones className="w-4 h-4 text-sky-400 shrink-0" />
          <span>
            Need help signing in? Call Helpline{" "}
            <a
              href="tel:+918287114669"
              className="text-white font-bold hover:underline"
            >
              +91 82871 14669
            </a>
          </span>
        </footer>
      </div>

      {/* =====================================================================
          2. MOBILE & TABLET STACKED VIEW (< 1024px)
      ====================================================================== */}
      <div
        data-testid="login-mobile-view"
        className="lg:hidden relative min-h-dvh w-full overflow-x-hidden flex flex-col justify-between bg-[#020C1E] text-white"
      >
        <MobileEducationalBackdrop />

        {/* Mobile Top White Header Bar */}
        <header className="relative z-30 w-full bg-white text-[#0B1C39] px-4 py-2.5 flex items-center justify-between shadow-md">
          <a href={mainSiteHref("/")} className="inline-flex items-center gap-2.5">
            <div className="relative w-8 h-8 shrink-0">
              <Image
                src="/DEC-logo.png"
                alt="DualEdge Careers Logo"
                fill
                sizes="32px"
                className="object-contain"
                priority
              />
            </div>
            <div className="leading-tight">
              <div className="text-[13px] font-extrabold text-[#0B1C39]">
                DualEdge Careers
              </div>
              <div className="text-[10px] font-bold text-[#0D5EF4]">
                Student Portal
              </div>
            </div>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="p-2 rounded-lg text-[#0B1C39] hover:bg-slate-100 transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </header>

        {/* Mobile Hamburger Dropdown Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="relative z-30 bg-white/95 backdrop-blur-md text-[#0B1C39] border-b border-slate-200 px-4 py-3 space-y-1 shadow-lg"
          >
            <a
              href={mainSiteHref("/")}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold hover:bg-slate-100"
            >
              <span>Back to Website</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0D5EF4]" />
            </a>
            <Link
              href="/courses"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold hover:bg-slate-100"
            >
              <span>Courses &amp; Packages</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <Link
              href="/test-papers"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold hover:bg-slate-100"
            >
              <span>Mock Test Papers</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <Link
              href={
                safeRedirect
                  ? `/signup?redirect=${encodeURIComponent(safeRedirect)}`
                  : "/signup"
              }
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-[#0D5EF4] hover:bg-blue-50"
            >
              <span>Create Student Account</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </nav>
        )}

        {/* Mobile Main Stacked Body */}
        <main className="relative z-10 flex-1 w-full max-w-md mx-auto px-4 pt-16 pb-3 flex flex-col justify-center">
          {/* Mobile Introductory Content */}
          <div className="text-center px-3 mb-5">
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/[0.07] px-3.5 py-1 text-[10px] font-bold tracking-[0.12em] uppercase text-slate-100">
              Zero Missed Opportunities
            </span>

            <h1 className="mt-3 text-[24px] sm:text-[27px] font-extrabold leading-[1.18] tracking-tight text-white max-w-[300px] mx-auto">
              Sign in to attempt{" "}
              <span className="text-[#FACC15]">mock tests</span> &amp; track your
              admissions.
            </h1>

            <p className="mt-2.5 text-xs sm:text-[13px] text-slate-200/90 leading-relaxed max-w-[330px] mx-auto">
              Access your unlocked Engineering &amp; Medical test papers, instant
              scorecards, enrolled courses, and counseling milestones in one
              place.
            </p>
          </div>

          {/* Mobile White Login Card */}
          <LoginFormCard
            identifier={identifier}
            onIdentifierChange={setIdentifier}
            password={password}
            onPasswordChange={setPassword}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((prev) => !prev)}
            rememberMe={rememberMe}
            onRememberMeChange={setRememberMe}
            error={error}
            submitting={submitting}
            onSubmit={handleLogin}
            safeRedirect={safeRedirect}
            compact
          />
        </main>

        {/* Mobile Bottom Helpline Footer */}
        <footer className="relative z-10 w-full py-4 px-4 flex items-center justify-center gap-2 text-xs text-slate-200">
          <Headphones className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span>
            Need help? Call{" "}
            <a
              href="tel:+918287114669"
              className="font-bold text-white hover:underline"
            >
              +91 82871 14669
            </a>
          </span>
        </footer>
      </div>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-screen flex items-center justify-center bg-[#020C1E] text-sm font-semibold text-slate-300">
          Loading login...
        </div>
      }
    >
      <LoginPageInner />
    </Suspense>
  );
}
