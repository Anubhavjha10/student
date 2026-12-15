"use client";

import React from "react";
import Link from "next/link";
import { RefreshCw, WifiOff, ArrowLeft } from "lucide-react";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div
      data-testid="pwa-offline-page"
      className="min-h-dvh w-full flex flex-col items-center justify-center p-6 bg-[#020C1E] text-white"
      style={{
        background:
          "radial-gradient(ellipse 90% 70% at 50% 35%, #07224A 0%, #03142E 55%, #020C1E 100%)",
      }}
    >
      <div className="w-full max-w-md bg-white text-[#0B1C39] rounded-[28px] p-7 sm:p-8 shadow-[0_28px_80px_rgba(2,8,23,0.58)] text-center space-y-5">
        <div className="flex items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F4F8FF] border border-slate-200 p-1.5 flex items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/DEC-logo.png"
              alt="DualEdge Careers Logo"
              width={48}
              height={48}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="text-left leading-tight">
            <div className="text-sm font-extrabold text-[#0B1C39]">
              DualEdge Careers
            </div>
            <div className="text-[11px] font-bold text-[#0D5EF4]">
              Student Portal
            </div>
          </div>
        </div>

        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#EBF3FF] text-[#0D5EF4] flex items-center justify-center">
          <WifiOff className="w-7 h-7" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B1C39]">
            You&apos;re Offline
          </h1>
          <p className="text-xs sm:text-sm text-[#5C6B7F] leading-relaxed">
            It looks like your internet connection was interrupted. Reconnect to
            continue accessing your mock tests, courses, results, and admission
            updates.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleRetry}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#0B57F0] hover:bg-[#0947C8] text-white text-sm font-bold py-3 rounded-xl shadow-[0_10px_24px_rgba(11,87,240,0.3)] transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="w-full inline-flex items-center justify-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-[#0B1C39] text-xs font-bold py-2.5 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Student Portal</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
