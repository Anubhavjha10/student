"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Clock,
  Eye,
  FileQuestion,
  Maximize2,
  MonitorOff,
  PlayCircle,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { TestPaper } from "@/lib/types/platform";
import { MAX_CHEATING_ATTEMPTS } from "@/lib/utils/exam-security";

export function ExamSecurityStartScreen({
  testPaper,
  totalQuestions,
  backHref,
  screenCaptureBlocked,
  fullscreenBlockedMessage,
  fullscreenSupported,
  starting,
  onStartTest,
  onRecheckCapture,
}: {
  testPaper: TestPaper;
  totalQuestions: number;
  backHref: string;
  screenCaptureBlocked: boolean;
  fullscreenBlockedMessage: string;
  fullscreenSupported: boolean;
  starting: boolean;
  onStartTest: () => void;
  onRecheckCapture: () => void;
}) {
  return (
    <div
      data-testid="exam-security-start-screen"
      className="min-h-dvh bg-[#020C1E] text-white flex flex-col justify-between p-4 sm:p-6"
      style={{
        background:
          "radial-gradient(ellipse 90% 70% at 50% 20%, #07224A 0%, #03142E 55%, #020C1E 100%)",
      }}
    >
      <header className="max-w-3xl w-full mx-auto flex items-center justify-between gap-3 pt-1">
        <div className="inline-flex items-center gap-2.5 bg-white rounded-full px-3.5 py-1.5 shadow-lg">
          <div className="relative w-7 h-7 shrink-0">
            <Image
              src="/DEC-logo.png"
              alt="DualEdge Careers"
              fill
              sizes="28px"
              className="object-contain"
              priority
            />
          </div>
          <div className="leading-tight pr-1">
            <div className="text-xs font-extrabold text-[#0B1C39]">
              DualEdge Careers
            </div>
            <div className="text-[10px] font-bold text-[#0D5EF4]">
              CBT Exam Security
            </div>
          </div>
        </div>

        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 hover:text-white bg-white/10 hover:bg-white/15 border border-white/15 px-3.5 py-2 rounded-full transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Tests</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center py-6">
        <div className="w-full max-w-2xl bg-white text-[#0B1C39] rounded-[28px] p-6 sm:p-8 shadow-[0_28px_80px_rgba(2,8,23,0.6)] space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0D5EF4] bg-[#EBF3FF] px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Exam Security Enabled</span>
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B1C39] leading-snug pt-1">
                {testPaper.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#5C6B7F]">
                {testPaper.mainCategory}
                {testPaper.examCategory ? ` • ${testPaper.examCategory}` : ""}
                {testPaper.subject ? ` • ${testPaper.subject}` : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-[#F4F8FF] border border-slate-200/80 p-3">
              <FileQuestion className="w-4 h-4 text-[#0D5EF4] mx-auto mb-1" />
              <div className="text-base sm:text-lg font-extrabold text-[#0B1C39]">
                {totalQuestions}
              </div>
              <div className="text-[11px] font-semibold text-[#5C6B7F]">
                Questions
              </div>
            </div>
            <div className="rounded-2xl bg-[#F4F8FF] border border-slate-200/80 p-3">
              <Award className="w-4 h-4 text-[#0D5EF4] mx-auto mb-1" />
              <div className="text-base sm:text-lg font-extrabold text-[#0B1C39]">
                {testPaper.maxMarks}
              </div>
              <div className="text-[11px] font-semibold text-[#5C6B7F]">
                Max Marks
              </div>
            </div>
            <div className="rounded-2xl bg-[#F4F8FF] border border-slate-200/80 p-3">
              <Clock className="w-4 h-4 text-[#0D5EF4] mx-auto mb-1" />
              <div className="text-base sm:text-lg font-extrabold text-[#0B1C39]">
                {testPaper.durationMinutes}m
              </div>
              <div className="text-[11px] font-semibold text-[#5C6B7F]">
                Duration
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8FAFF] border border-[#CFE0FF] p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-[#0B1C39] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#0D5EF4]" />
              <span>Security Rules &amp; Proctoring Notice</span>
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
              <li className="flex items-start gap-2.5">
                <Maximize2 className="w-4 h-4 text-[#0D5EF4] shrink-0 mt-0.5" />
                <span>
                  <strong>Fullscreen mode is required.</strong> Exiting
                  fullscreen during the test triggers a security warning.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Eye className="w-4 h-4 text-[#0D5EF4] shrink-0 mt-0.5" />
                <span>
                  <strong>
                    Switching tabs or leaving the test counts as a violation.
                  </strong>{" "}
                  You have a 10-second grace period on the first two violations
                  to return and restore fullscreen.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>
                    Three confirmed violations ({MAX_CHEATING_ATTEMPTS}/
                    {MAX_CHEATING_ATTEMPTS}) result in immediate automatic
                    submission
                  </strong>{" "}
                  with status marked as <em>Cheating Detected</em>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MonitorOff className="w-4 h-4 text-[#0D5EF4] shrink-0 mt-0.5" />
                <span>
                  <strong>
                    Screen-sharing restrictions apply where detectable.
                  </strong>{" "}
                  Browser-managed screen sharing must be stopped before starting.
                </span>
              </li>
            </ul>
            {!fullscreenSupported && (
              <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                Note: Your browser does not support DOM Fullscreen mode. Tab
                switching and window focus monitoring remain strictly active.
              </p>
            )}
          </div>

          {screenCaptureBlocked && (
            <div
              role="alert"
              data-testid="screen-capture-blocked-alert"
              className="rounded-2xl bg-rose-50 border border-rose-300 p-4 flex items-start justify-between gap-3 text-xs sm:text-sm text-rose-900"
            >
              <div className="flex items-start gap-2.5">
                <MonitorOff className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-extrabold">
                    Screen recording or screen sharing detected. Please stop it
                    before starting the test.
                  </p>
                  <p className="text-xs text-rose-700">
                    Stop any active browser screen sharing session and re-check
                    below to unlock the Start Test button.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRecheckCapture}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              >
                Re-check
              </button>
            </div>
          )}

          {fullscreenBlockedMessage && (
            <div
              role="alert"
              data-testid="fullscreen-blocked-alert"
              className="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 text-xs sm:text-sm font-semibold text-amber-900"
            >
              {fullscreenBlockedMessage}
            </div>
          )}

          <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-[11px] text-[#5C6B7F]">
              The exam countdown starts only after security checks and fullscreen
              entry complete.
            </p>
            <button
              type="button"
              disabled={starting || screenCaptureBlocked}
              onClick={onStartTest}
              data-testid="exam-start-btn"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0B57F0] hover:bg-[#0947C8] disabled:opacity-50 text-white text-sm font-bold px-7 py-3.5 rounded-xl shadow-[0_10px_24px_rgba(11,87,240,0.3)] transition-all"
            >
              <PlayCircle className="w-4 h-4" />
              <span>{starting ? "Starting..." : "Start Test"}</span>
            </button>
          </div>
        </div>
      </main>

      <footer className="text-center text-[11px] text-slate-400 pb-1">
        DualEdge Careers Secure CBT Examination Environment
      </footer>
    </div>
  );
}

export function ViolationWarningModal({
  open,
  attemptsCount,
  maxAttempts,
  reason,
  graceSecondsLeft,
  restoreError,
  fullscreenRequired,
  onRestoreAndResume,
}: {
  open: boolean;
  attemptsCount: number;
  maxAttempts: number;
  reason: string;
  graceSecondsLeft: number;
  restoreError: string;
  fullscreenRequired: boolean;
  onRestoreAndResume: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="exam-violation-title"
      data-testid="exam-violation-modal"
      className="fixed inset-0 z-[80] bg-[#020C1E]/85 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white text-[#0B1C39] rounded-[28px] p-6 sm:p-7 shadow-[0_28px_80px_rgba(2,8,23,0.75)] border-2 border-rose-500 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                Cheating Attempts: {attemptsCount}/{maxAttempts}
              </span>
              <h2
                id="exam-violation-title"
                className="text-lg font-extrabold text-rose-700 mt-1"
              >
                CHEATING ATTEMPT DETECTED
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
            Violation Reason
          </p>
          <p
            data-testid="exam-violation-reason"
            className="text-sm font-bold text-[#0B1C39]"
          >
            {reason}
          </p>
        </div>

        <div className="rounded-2xl bg-[#031229] text-white p-4 flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-slate-300">
              Grace Period Remaining
            </p>
            <p className="text-[11px] text-slate-400">
              Return and restore {fullscreenRequired ? "fullscreen" : "focus"} before
              countdown hits 0s or your test auto-submits.
            </p>
          </div>
          <div
            data-testid="exam-grace-countdown"
            className="text-3xl font-extrabold font-mono text-[#FACC15] tabular-nums shrink-0"
          >
            {graceSecondsLeft}s
          </div>
        </div>

        {restoreError && (
          <p
            role="alert"
            className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5"
          >
            {restoreError}
          </p>
        )}

        <button
          type="button"
          onClick={onRestoreAndResume}
          data-testid="exam-restore-fullscreen-btn"
          className="w-full inline-flex items-center justify-center gap-2 bg-[#0B57F0] hover:bg-[#0947C8] text-white text-sm font-bold py-3.5 rounded-xl shadow-[0_10px_24px_rgba(11,87,240,0.3)] transition-colors"
        >
          <Maximize2 className="w-4 h-4" />
          <span>
            {fullscreenRequired
              ? "Return to Fullscreen & Resume Test"
              : "Resume Active Test"}
          </span>
        </button>
      </div>
    </div>
  );
}

export function ExamWatermarkOverlay({
  studentLabel,
  testId,
  attemptId,
}: {
  studentLabel: string;
  testId: string;
  attemptId: string;
}) {
  const stamp = `${studentLabel} • ${testId.slice(0, 8)} • ${attemptId.slice(-8)}`;
  const tiles = Array.from({ length: 12 }, (_, idx) => idx);

  return (
    <div
      aria-hidden="true"
      data-testid="exam-watermark-overlay"
      className="pointer-events-none select-none absolute inset-0 z-10 overflow-hidden grid grid-cols-2 sm:grid-cols-3 gap-6 p-6 opacity-[0.055]"
    >
      {tiles.map((idx) => (
        <div
          key={idx}
          className="flex items-center justify-center -rotate-24 text-[11px] font-extrabold tracking-wide text-[#0B1C39] whitespace-nowrap"
        >
          {stamp}
        </div>
      ))}
    </div>
  );
}
