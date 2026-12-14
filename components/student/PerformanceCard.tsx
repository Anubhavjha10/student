"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, PlayCircle } from "lucide-react";
import type { TestResult } from "@/lib/types/platform";

interface PerformanceCardProps {
  results: TestResult[];
  avgScorePct: number;
  avgAccuracyPct: number;
}

export default function PerformanceCard({
  results,
  avgScorePct,
  avgAccuracyPct,
}: PerformanceCardProps) {
  const chartPoints = useMemo(() => {
    if (results.length === 0) return [];
    // Sort chronologically oldest -> newest so latest score is always on the right
    const chronological = [...results]
      .sort((a, b) => (a.submittedAt || "").localeCompare(b.submittedAt || ""))
      .slice(-7);
    return chronological.map((r, idx) => {
      const pct =
        r.maxMarks > 0
          ? Math.max(0, Math.min(100, Math.round((r.score / r.maxMarks) * 100)))
          : 0;
      const shortLabel =
        r.submittedAt && r.submittedAt.length >= 10
          ? r.submittedAt.slice(5, 10)
          : `Test ${idx + 1}`;
      return {
        id: r.id,
        label: shortLabel,
        title: r.testTitle,
        pct,
      };
    });
  }, [results]);

  // Build smooth SVG path across 520x170 coordinate system
  const svgChart = useMemo(() => {
    if (chartPoints.length === 0) return null;
    const width = 520;
    const height = 160;
    const padX = 28;
    const padY = 20;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const coords = chartPoints.map((pt, idx) => {
      const x =
        chartPoints.length === 1
          ? width / 2
          : padX + (idx / (chartPoints.length - 1)) * innerW;
      const y = padY + innerH - (pt.pct / 100) * innerH;
      return { ...pt, x, y };
    });

    let linePath = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const cx = (prev.x + curr.x) / 2;
      linePath += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }

    const last = coords[coords.length - 1];
    const first = coords[0];
    const areaPath =
      coords.length === 1
        ? ""
        : `${linePath} L ${last.x} ${height - padY} L ${first.x} ${height - padY} Z`;

    return { coords, linePath, areaPath, width, height, last };
  }, [chartPoints]);

  const statusText =
    results.length === 0
      ? "Attempt a mock test to track your progress"
      : avgScorePct >= 75
        ? "Excellent Performance!"
        : avgScorePct >= 50
          ? "Steady Progress!"
          : "Keep Practicing!";

  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (Math.min(100, Math.max(0, avgScorePct)) / 100) * ringCircumference;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_10px_28px_rgba(11,28,57,0.05)] flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#EFF7FF] text-[#0D5EF4] flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <h2 className="text-base font-extrabold text-[#0B1C39]">
            Your Performance Overview
          </h2>
        </div>

        <Link
          href="/student/results"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0D5EF4] hover:underline shrink-0"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {results.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-4 rounded-2xl bg-[#F8FAFF] border border-dashed border-slate-200">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF7FF] text-[#0D5EF4] flex items-center justify-center mb-3">
            <BarChart3 className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-[#0B1C39]">
            No mock test analytics yet
          </p>
          <p className="mt-1 text-xs text-[#5C6B7F] max-w-xs">
            Complete your first mock test to view real-time score trends and
            accuracy insights here.
          </p>
          <Link
            href="/student/test-papers"
            className="mt-4 inline-flex items-center gap-1.5 bg-[#0D5EF4] hover:bg-[#0A4BD0] text-white text-xs font-bold px-4 py-2 rounded-full transition-colors"
          >
            <PlayCircle className="w-3.5 h-3.5" />
            <span>Start a Mock Test</span>
          </Link>
        </div>
      ) : (
        <>
          {/* Mobile Circular Progress Donut (< sm) */}
          <div className="sm:hidden flex items-center gap-5 py-2">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  stroke="#E8F0FE"
                  strokeWidth="10"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  stroke="#0D5EF4"
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="absolute text-lg font-extrabold text-[#0B1C39]">
                {avgScorePct}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#5C6B7F]">
                Average Score
              </p>
              <p className="text-sm font-extrabold text-emerald-600 mt-0.5">
                {statusText}
              </p>
              <p className="text-xs text-[#5C6B7F] mt-1">
                {avgAccuracyPct}% Avg Accuracy across {results.length} test
                {results.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          {/* Desktop & Tablet Area Trend Chart (>= sm) */}
          {svgChart && (
            <div className="hidden sm:block">
              <div className="relative rounded-2xl bg-[#F8FBFF] border border-slate-100 p-3">
                <svg
                  viewBox={`0 0 ${svgChart.width} ${svgChart.height}`}
                  className="w-full h-44 overflow-visible"
                >
                  <defs>
                    <linearGradient
                      id="perfAreaFill"
                      x1="0%"
                      y1="0%"
                      x2="0%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#0D5EF4" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#0D5EF4" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal percentage grid lines */}
                  {[0, 25, 50, 75, 100].map((pct) => {
                    const y = 20 + (160 - 40) - (pct / 100) * (160 - 40);
                    return (
                      <g key={pct}>
                        <line
                          x1="28"
                          y1={y}
                          x2={svgChart.width - 28}
                          y2={y}
                          stroke="#E2E8F0"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y={y + 3}
                          fill="#64748B"
                          fontSize="10"
                          fontWeight="600"
                        >
                          {pct}%
                        </text>
                      </g>
                    );
                  })}

                  {/* Gradient area fill */}
                  {svgChart.areaPath && (
                    <path d={svgChart.areaPath} fill="url(#perfAreaFill)" />
                  )}

                  {/* Smooth line */}
                  {svgChart.coords.length > 1 && (
                    <path
                      d={svgChart.linePath}
                      fill="none"
                      stroke="#0D5EF4"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Data point circles + x-axis labels */}
                  {svgChart.coords.map((pt) => (
                    <g key={pt.id}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="4.5"
                        fill="#0D5EF4"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={svgChart.height - 2}
                        textAnchor="middle"
                        fill="#64748B"
                        fontSize="10"
                        fontWeight="600"
                      >
                        {pt.label}
                      </text>
                    </g>
                  ))}

                  {/* Latest Score Pill Badge */}
                  <g
                    transform={`translate(${Math.min(
                      svgChart.width - 54,
                      Math.max(36, svgChart.last.x)
                    )}, ${Math.max(18, svgChart.last.y - 22)})`}
                  >
                    <rect
                      x="-22"
                      y="-11"
                      width="44"
                      height="20"
                      rx="10"
                      fill="#0B1C39"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="10"
                      fontWeight="800"
                    >
                      {svgChart.last.pct}%
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
