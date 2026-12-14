"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
} from "lucide-react";
import {
  forgotPasswordApi,
  resetPasswordApi,
} from "@/lib/services/platform-api";
import AuthPageShell from "@/components/auth/AuthPageShell";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [resetToken, setResetToken] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = identifier.trim();
    if (!trimmedEmail) {
      setError("Please enter your registered email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await forgotPasswordApi(trimmedEmail);
      if (res.resetToken) {
        setResetToken(res.resetToken);
        const mins = Math.max(1, Math.round(res.expiresInSeconds / 60));
        setSuccessMessage(
          `Your reset code is ready and filled in below (valid for ${mins} min). Choose your new password.`
        );
      } else {
        setSuccessMessage(
          "If an account is registered with that email, we've sent a password reset code to your inbox. Please check your email (including spam) and enter the code below."
        );
      }
      setStep("reset");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process password reset request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetToken.trim()) {
      setError("Please enter the reset code sent to your email.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await resetPasswordApi({
        token: resetToken.trim(),
        newPassword,
      });
      setStep("done");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Invalid or expired reset token."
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
          : "rounded-[28px] p-7 xl:p-9 space-y-5 shadow-[0_28px_80px_rgba(2,8,23,0.58)]"
      }`}
    >
      <div>
        <span
          className={`inline-block font-extrabold uppercase tracking-wider text-[#0D5EF4] bg-[#EBF3FF] rounded-full ${
            compact ? "text-[10px] px-2.5 py-1" : "text-[11px] px-3 py-1"
          }`}
        >
          Account Recovery
        </span>
        <h2
          className={`font-extrabold text-[#0B1C39] tracking-tight ${
            compact ? "mt-2 text-[22px]" : "mt-3 text-[28px]"
          }`}
        >
          Reset Your Password
        </h2>
        <p
          className={`text-[#5C6B7F] ${
            compact ? "mt-0.5 text-xs" : "mt-1 text-[13px]"
          }`}
        >
          {step === "request"
            ? "Enter your registered email address to receive a password reset code."
            : step === "reset"
              ? "Enter the reset code and choose a new password."
              : "Your password has been updated securely."}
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

      {step === "done" ? (
        <div className="text-center space-y-4 py-2">
          <div className="mx-auto w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-xs sm:text-sm text-[#5C6B7F] leading-relaxed">
            Your password has been reset successfully. All previous sessions
            have been signed out — please log in with your new password.
          </p>
          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 bg-[#0B57F0] hover:bg-[#0947C8] text-white text-sm font-bold py-3.5 rounded-xl shadow-[0_10px_24px_rgba(11,87,240,0.3)] transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Login</span>
          </Link>
        </div>
      ) : step === "reset" ? (
        <form
          onSubmit={handleResetPassword}
          className={compact ? "space-y-3" : "space-y-4"}
          noValidate
        >
          {successMessage && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800 break-all"
            >
              {successMessage}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0B1C39] mb-1.5">
              Reset Code
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Enter reset code from email"
                className={`w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-4 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors ${
                  compact ? "py-2.5" : "py-2.5 xl:py-3"
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1C39] mb-1.5">
              New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showNewPassword ? "text" : "password"}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className={`w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-11 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors ${
                  compact ? "py-2.5" : "py-2.5 xl:py-3"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1C39] p-1"
              >
                {showNewPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1C39] mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className={`w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-11 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors ${
                  compact ? "py-2.5" : "py-2.5 xl:py-3"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1C39] p-1"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full flex items-center justify-center gap-2 bg-[#0B57F0] hover:bg-[#0947C8] disabled:opacity-60 text-white text-sm font-bold rounded-xl shadow-[0_10px_24px_rgba(11,87,240,0.3)] transition-all ${
              compact ? "py-3" : "py-3.5"
            }`}
          >
            <span>
              {submitting ? "Updating Password..." : "Confirm Password Reset"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => {
                setStep("request");
                setError("");
                setSuccessMessage("");
              }}
              className="text-xs font-semibold text-[#5C6B7F] hover:text-[#0D5EF4]"
            >
              Request a new reset link
            </button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleRequestReset}
          className={compact ? "space-y-3.5" : "space-y-4"}
          noValidate
        >
          <div>
            <label className="block text-xs font-bold text-[#0B1C39] mb-1.5">
              Registered Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                autoComplete="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="student@example.com"
                className={`w-full rounded-xl bg-[#F3F6FA] border border-slate-200 pl-10 pr-4 text-sm text-[#0B1C39] placeholder:text-slate-400 focus:bg-white focus:border-[#0D5EF4] focus:outline-none transition-colors ${
                  compact ? "py-2.5" : "py-2.5 xl:py-3"
                }`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full flex items-center justify-center gap-2 bg-[#0B57F0] hover:bg-[#0947C8] disabled:opacity-60 text-white text-sm font-bold rounded-xl shadow-[0_10px_24px_rgba(11,87,240,0.3)] transition-all ${
              compact ? "py-3" : "py-3.5"
            }`}
          >
            <span>{submitting ? "Sending Reset Link..." : "Send Reset Link"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {step !== "done" && (
        <div
          className={`border-t border-slate-100 text-center ${
            compact ? "pt-3 text-xs" : "pt-4 text-xs sm:text-[13px]"
          }`}
        >
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-bold text-[#0D5EF4] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <AuthPageShell
      testIdPrefix="forgot-password"
      heading={
        <>
          Forgot Your <span className="text-[#FACC15]">Password?</span>
        </>
      }
      supportingText="Don't worry. Enter your registered email address and follow the steps to reset your password."
      renderCard={renderCard}
    />
  );
}
