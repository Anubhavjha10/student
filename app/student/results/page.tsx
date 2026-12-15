"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Eye,
  Printer,
  ShieldAlert,
  Target,
  X,
} from "lucide-react";
import StudentShell from "@/components/student/StudentShell";
import EmptyState from "@/components/ui/EmptyState";
import MathText from "@/components/ui/MathText";
import { usePlatform } from "@/lib/context/PlatformContext";
import type { TestResult } from "@/lib/types/platform";

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

export default function StudentResultsPage() {
  const { results } = usePlatform();
  const [selectedResult, setSelectedResult] = useState<TestResult | null>(null);

  const summary = useMemo(() => {
    if (results.length === 0) {
      return { avgScore: 0, avgAccuracy: 0, bestScore: 0 };
    }
    const pcts = results.map((r) =>
      r.maxMarks > 0 ? Math.max(0, Math.round((r.score / r.maxMarks) * 100)) : 0
    );
    const avgScore = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
    const avgAccuracy = Math.round(
      results.reduce((s, r) => s + (r.accuracyPercentage || 0), 0) /
        results.length
    );
    const bestScore = Math.max(...pcts);
    return { avgScore, avgAccuracy, bestScore };
  }, [results]);

  return (
    <StudentShell
      title="My Results & Analytics"
      subtitle="Compare past mock test attempts, inspect accuracy trends, and review explanations."
      headerAction={
        <Link
          href="/student/test-papers"
          className="inline-flex items-center gap-2 rounded-full bg-[#0D5EF4] hover:bg-[#0A4BD0] px-4 py-2 text-xs font-bold text-white shadow transition-colors"
        >
          <span>Attempt New Test</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Top Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/85 p-4 shadow-2xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFF7FF] text-[#0D5EF4] flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#5C6B7F]">
                Attempts
              </p>
              <p className="text-xl font-extrabold text-[#0B1C39]">
                {results.length}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/85 p-4 shadow-2xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#5C6B7F]">
                Avg Score
              </p>
              <p className="text-xl font-extrabold text-[#0B1C39]">
                {summary.avgScore}%
              </p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/85 p-4 shadow-2xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#5C6B7F]">
                Avg Accuracy
              </p>
              <p className="text-xl font-extrabold text-[#0B1C39]">
                {summary.avgAccuracy}%
              </p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/85 p-4 shadow-2xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#5C6B7F]">
                Best Score
              </p>
              <p className="text-xl font-extrabold text-[#0B1C39]">
                {summary.bestScore}%
              </p>
            </div>
          </div>
        </div>

        {/* Performance Comparison Bars */}
        {results.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-[0_10px_28px_rgba(11,28,57,0.05)]">
            <h2 className="text-base font-extrabold text-[#0B1C39] mb-4">
              Attempt Performance Comparison
            </h2>
            <div className="space-y-3.5">
              {results.map((r) => {
                const pct =
                  r.maxMarks > 0
                    ? Math.max(0, Math.round((r.score / r.maxMarks) * 100))
                    : 0;
                return (
                  <div key={r.id}>
                    <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-1">
                      <span className="text-[#0B1C39] truncate pr-4">
                        {r.testTitle} ({r.submittedAt})
                      </span>
                      <span className="text-[#0D5EF4] font-bold shrink-0">
                        {r.score}/{r.maxMarks} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#EFF4FA] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#0D5EF4] to-[#38BDF8] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Past Attempts List (Mobile Cards + Desktop Table) */}
        <div className="bg-white rounded-2xl border border-slate-200/85 shadow-[0_10px_28px_rgba(11,28,57,0.05)] overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-[#0B1C39]">
              Past Test Attempts ({results.length})
            </h2>
            <Link
              href="/student/test-papers"
              className="text-xs font-bold text-[#0D5EF4] hover:underline inline-flex items-center gap-1"
            >
              <span>Attempt New Test</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {results.length === 0 ? (
            <EmptyState
              compact
              icon={Award}
              title="No test attempts recorded yet"
              description="Start a free or unlocked mock test to view your scorecards, accuracy breakdown, and explanations."
              action={{
                label: "Browse Test Papers",
                href: "/student/test-papers",
              }}
              className="border-0 rounded-none"
            />
          ) : (
            <>
              {/* Mobile Stacked Result Cards (< md) */}
              <div className="md:hidden divide-y divide-slate-100">
                {results.map((r) => (
                  <div key={r.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-[#0B1C39]">
                          {r.testTitle}
                        </h3>
                        {r.securityStatus === "Cheating Detected" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                            <ShieldAlert className="w-3 h-3" />
                            <span>
                              Cheating Detected ({r.cheatingAttempts ?? 3}/3)
                            </span>
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-extrabold text-[#0D5EF4] bg-[#EFF7FF] px-2.5 py-1 rounded-full shrink-0">
                        {r.score}/{r.maxMarks}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C6B7F]">
                      <span className="text-emerald-700 font-bold">
                        {r.correctCount} Correct
                      </span>
                      <span className="text-rose-600 font-bold">
                        {r.incorrectCount} Wrong
                      </span>
                      <span>{r.accuracyPercentage}% Accuracy</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDuration(r.timeTakenSeconds)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-[#5C6B7F]">
                        {r.submittedAt}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedResult(r)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0D5EF4]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#5C6B7F]"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table (>= md) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="bg-[#FAFCFF] border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-[#5C6B7F]">
                    <tr>
                      <th className="py-3.5 px-5">Test Title</th>
                      <th className="py-3.5 px-5">Score</th>
                      <th className="py-3.5 px-5">Correct / Wrong</th>
                      <th className="py-3.5 px-5">Accuracy</th>
                      <th className="py-3.5 px-5">Time Taken</th>
                      <th className="py-3.5 px-5">Date</th>
                      <th className="py-3.5 px-5 text-right">Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {results.map((r) => (
                      <tr key={r.id} className="hover:bg-[#FAFCFF]">
                        <td className="py-4 px-5 font-bold text-[#0B1C39]">
                          <div>{r.testTitle}</div>
                          {r.securityStatus === "Cheating Detected" && (
                            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                              <ShieldAlert className="w-3 h-3" />
                              <span>
                                Cheating Detected ({r.cheatingAttempts ?? 3}/3)
                              </span>
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-5 font-extrabold text-[#0D5EF4]">
                          {r.score} / {r.maxMarks}
                        </td>
                        <td className="py-4 px-5 text-xs">
                          <span className="text-emerald-700 font-bold">
                            {r.correctCount} ✓
                          </span>{" "}
                          /{" "}
                          <span className="text-rose-600 font-bold">
                            {r.incorrectCount} ✗
                          </span>
                        </td>
                        <td className="py-4 px-5 font-semibold text-[#0B1C39]">
                          {r.accuracyPercentage}%
                        </td>
                        <td className="py-4 px-5 text-[#5C6B7F]">
                          {formatDuration(r.timeTakenSeconds)}
                        </td>
                        <td className="py-4 px-5 text-[#5C6B7F]">
                          {r.submittedAt}
                        </td>
                        <td className="py-4 px-5 text-right whitespace-nowrap space-x-3">
                          <button
                            type="button"
                            onClick={() => setSelectedResult(r)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0D5EF4] hover:underline"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Review</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#5C6B7F] hover:text-[#0B1C39]"
                            title="Print / Download Result Report PDF"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {selectedResult && (
        <div
          className="fixed inset-0 z-50 bg-[#020C1E]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedResult(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-7 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-[#0D5EF4]" />
                <h3 className="text-lg font-extrabold text-[#0B1C39]">
                  {selectedResult.testTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResult(null)}
                aria-label="Close review"
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#0B1C39]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div className="rounded-xl bg-[#EFF7FF] p-3">
                <div className="font-extrabold text-[#0D5EF4] text-lg">
                  {selectedResult.score}/{selectedResult.maxMarks}
                </div>
                <div className="text-xs text-[#5C6B7F]">Score</div>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3">
                <div className="font-extrabold text-emerald-700 text-lg">
                  {selectedResult.accuracyPercentage}%
                </div>
                <div className="text-xs text-emerald-700">Accuracy</div>
              </div>
              <div className="rounded-xl bg-slate-100 p-3">
                <div className="font-extrabold text-[#0B1C39] text-lg">
                  {formatDuration(selectedResult.timeTakenSeconds)}
                </div>
                <div className="text-xs text-[#5C6B7F]">Time</div>
              </div>
            </div>

            {selectedResult.securityStatus === "Cheating Detected" && (
              <div
                data-testid="results-modal-cheating-summary"
                className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-2 text-xs text-rose-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold text-rose-700">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Status: Cheating Detected</span>
                  </span>
                  <span>
                    Cheating Attempts: {selectedResult.cheatingAttempts ?? 3}/3
                  </span>
                </div>
                {selectedResult.finalViolationReason && (
                  <p>
                    <strong>Final Violation Reason:</strong>{" "}
                    {selectedResult.finalViolationReason}
                  </p>
                )}
              </div>
            )}

            {selectedResult.evaluations.length === 0 ? (
              <div className="rounded-xl bg-[#FAFCFF] border border-slate-200 p-5 text-sm text-[#5C6B7F]">
                <CheckCircle2 className="w-5 h-5 text-[#0D5EF4] mb-2" />
                This is a summary attempt. Complete any live mock test under{" "}
                <strong>Test Papers</strong> to inspect full
                question-by-question answers and explanations here.
              </div>
            ) : (
              <div className="space-y-4">
                {selectedResult.evaluations.map((ev, i) => (
                  <div
                    key={ev.questionId}
                    className="rounded-xl border border-slate-200 p-4 space-y-2 text-sm bg-[#FAFCFF]"
                  >
                    <div className="flex justify-between font-bold text-xs">
                      <span className="text-[#0D5EF4]">Q{i + 1}</span>
                      <span
                        className={
                          ev.isCorrect ? "text-emerald-700" : "text-rose-600"
                        }
                      >
                        {ev.isUnanswered
                          ? "Unanswered"
                          : ev.isCorrect
                            ? "Correct"
                            : "Incorrect"}
                      </span>
                    </div>
                    <p className="font-semibold text-[#0B1C39] whitespace-pre-line">
                      <MathText text={ev.questionText} />
                    </p>
                    {ev.options && ev.options.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {ev.options.map((opt, optIdx) => {
                          const isCorrectOpt = optIdx === ev.correctIndex;
                          const isSelectedWrong =
                            ev.selectedIndex === optIdx && !ev.isCorrect;

                          return (
                            <div
                              key={optIdx}
                              className={`px-3 py-2 rounded-lg border font-medium flex items-start gap-1.5 min-w-0 ${
                                isCorrectOpt
                                  ? "bg-emerald-50 border-emerald-400 text-emerald-900"
                                  : isSelectedWrong
                                    ? "bg-rose-50 border-rose-400 text-rose-900"
                                    : "bg-white border-slate-200 text-[#5C6B7F]"
                              }`}
                            >
                              <span className="font-bold shrink-0">
                                ({String.fromCharCode(65 + optIdx)})
                              </span>
                              <MathText
                                text={opt}
                                className="min-w-0 flex-1 whitespace-pre-line"
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <p className="text-xs text-emerald-800 whitespace-pre-line">
                      <strong>Correct Answer:</strong>{" "}
                      <MathText text={ev.options[ev.correctIndex]} />
                    </p>
                    {ev.explanation && (
                      <p className="text-xs text-[#5C6B7F] whitespace-pre-line">
                        <strong>Explanation:</strong>{" "}
                        <MathText text={ev.explanation} />
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </StudentShell>
  );
}
