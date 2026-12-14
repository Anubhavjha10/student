"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { usePlatform } from "@/lib/context/PlatformContext";
import AuthPageShell, {
  type AuthBenefitItem,
} from "@/components/auth/AuthPageShell";

const SIGNUP_BENEFITS: AuthBenefitItem[] = [
  {
    icon: (
      <CheckCircle2 className="w-4 h-4 xl:w-[18px] xl:h-[18px] text-emerald-400 shrink-0" />
    ),
    text: "Access Engineering & Medical mock tests.",
  },
  {
    icon: (
      <BookOpen className="w-4 h-4 xl:w-[18px] xl:h-[18px] text-sky-400 shrink-0" />
    ),
    text: "Track scores, results and learning progress.",
  },
  {
    icon: (
      <Award className="w-4 h-4 xl:w-[18px] xl:h-[18px] text-[#FACC15] shrink-0" />
    ),
    text: "Manage courses, purchases and admission updates.",
  },
];

function SignupPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect") ?? "";
  const safeRedirect = (() => {
    if (!redirectParam) return "/student/dashboard";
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
    return "/student/dashboard";
  })();
  const { signupStudentWithBackend } = usePlatform();
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const loginHref = redirectParam
    ? `/login?redirect=${encodeURIComponent(safeRedirect)}`
    : "/login";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !fullName.trim() ||
      !email.trim() ||
      mobile.replace(/\D/g, "").length < 10
    ) {
      setError(
        "Please enter full name, valid email address, and 10-digit mobile number."
      );
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Password and Confirm Password do not match.");
      return;
    }
    if (!acceptTerms) {
      setError(
        "Please accept the Terms & Conditions to create your student account."
      );
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await signupStudentWithBackend({
        fullName: fullName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        whatsapp: mobile.trim(),
        password,
        interestedStream: "Engineering",
      });
      setRegistered(true);
      setTimeout(() => {
        if (
          safeRedirect.startsWith("http://") ||
          safeRedirect.startsWith("https://")
        ) {
          window.location.href = safeRedirect;
        } else {
          router.push(safeRedirect);
        }
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderCard = ({ compact }: { compact: boolean }) => (
    <div
      className={`w-full bg-white text-[#0B1C39] ${
        compact
          ? "rounded-[22px] p-5 sm:p-6 space-y-3.5 shadow-[0_20px_50px_rgba(2,8,23,0.55)]"
          : "rounded-[28px] p-6 xl:p-7 space-y-4 shadow-[0_28px_80px_rgba(2,8,23,0.58)]"
      }`}
    >
      <div>
        <span
          className={`inline-block font-extrabold uppercase tracking-wider text-[#0D5EF4] bg-[#EBF3FF] rounded-full ${
            compact ? "text-[10px] px-2.5 py-1" : "text-[11px] px-3 py-1"
          }`}
        >
          Student Registration
        </span>
        <h2
          className={`font-extrabold text-[#0B1C39] tracking-tight ${
            compact ? "mt-2 text-[22px]" : "mt-2.5 text-[26px]"
          }`}
        >
          Create Your Account
        </h2>
        <p
          className={`text-[#5C6B7F] ${
            compact ? "mt-0.5 text-xs" : "mt-0.5 text-[13px]"
          }`}
        >
          Join DualEdge Careers and start preparing for your future.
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

      {registered && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
        >
          Account created! A confirmation email has been sent to your inbox.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className={compact ? "space-y-3" : "space-y-3.5"}
        noValidate
      >
        {/* Full Name */}
        <div>
          <label className="block text-xs font-bold text-[#0B1C39] mb-1">
            Full Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Email & Mobile Number */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#0B1C39] mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-3 py-2.5 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1C39] mb-1">
              Mobile Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                autoComplete="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-3 py-2.5 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#0B1C39] mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-10 py-2.5 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1C39] p-1"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1C39] mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-10 py-2.5 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1C39] p-1"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Terms & Conditions Acceptance */}
        <label className="flex items-start gap-2 pt-0.5 text-[11px] sm:text-xs text-[#5C6B7F] cursor-pointer">
          <input
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 accent-[#0D5EF4] rounded shrink-0"
          />
          <span>
            I agree to the DualEdge Careers Terms &amp; Conditions and consent
            to receive exam &amp; admission updates.
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className={`w-full flex items-center justify-center gap-2 bg-[#0B57F0] hover:bg-[#0947C8] disabled:opacity-60 text-white text-sm font-bold rounded-xl shadow-[0_10px_24px_rgba(11,87,240,0.3)] transition-all ${
            compact ? "py-3" : "py-3.5"
          }`}
        >
          <span>
            {submitting ? "Creating Account..." : "Create Student Account"}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div
        className={`border-t border-slate-100 text-center text-[#5C6B7F] ${
          compact ? "pt-3 text-xs" : "pt-3.5 text-xs sm:text-[13px]"
        }`}
      >
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-bold text-[#0D5EF4] hover:underline"
        >
          Login
        </Link>
      </div>
    </div>
  );

  return (
    <AuthPageShell
      testIdPrefix="signup"
      heading={
        <>
          Start Your Journey With{" "}
          <span className="text-[#FACC15]">DualEdge Careers.</span>
        </>
      }
      supportingText="Create your student account to access Engineering & Medical mock tests, track your performance, explore courses and manage your admission journey."
      benefits={SIGNUP_BENEFITS}
      renderCard={renderCard}
      loginHref={loginHref}
      signupHref={
        redirectParam
          ? `/signup?redirect=${encodeURIComponent(safeRedirect)}`
          : "/signup"
      }
    />
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-screen flex items-center justify-center bg-[#020C1E] text-sm font-semibold text-slate-300">
          Loading registration...
        </div>
      }
    >
      <SignupPageInner />
    </Suspense>
  );
}
