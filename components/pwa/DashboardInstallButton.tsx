"use client";

import React from "react";
import { CheckCircle2, Download } from "lucide-react";
import { usePwa } from "@/components/pwa/PwaContext";

interface DashboardInstallButtonProps {
  variant?: "header" | "header-compact" | "sheet";
}

export default function DashboardInstallButton({
  variant = "header",
}: DashboardInstallButtonProps) {
  const { hydrated, isInstalled, triggerInstall } = usePwa();

  if (!hydrated) return null;

  if (variant === "sheet") {
    if (isInstalled) {
      return (
        <div
          data-testid="pwa-sheet-installed-status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-emerald-800"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold">App Installed</p>
              <p className="text-[11px] text-emerald-700">
                DualEdge Careers is ready on your device
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => void triggerInstall()}
        data-testid="pwa-sheet-install-btn"
        className="w-full flex items-center justify-between gap-3 rounded-2xl border border-[#CFE0FF] bg-[#EFF6FF] hover:bg-[#E2EEFF] px-3.5 py-3 text-left transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#0D5EF4] text-white flex items-center justify-center shrink-0">
            <Download className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0B1C39]">Install App</p>
            <p className="text-[11px] text-[#5C6B7F]">
              Add DualEdge Careers to your home screen
            </p>
          </div>
        </div>
      </button>
    );
  }

  if (variant === "header-compact") {
    if (isInstalled) {
      return (
        <span
          title="App Installed"
          data-testid="pwa-mobile-installed-badge"
          className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-[10px] font-bold text-emerald-200"
        >
          <CheckCircle2 className="w-3 h-3" />
          <span>Installed</span>
        </span>
      );
    }

    return (
      <button
        type="button"
        onClick={() => void triggerInstall()}
        aria-label="Install DualEdge Careers App"
        data-testid="pwa-mobile-install-btn"
        className="inline-flex items-center gap-1 rounded-full bg-[#0D5EF4] hover:bg-[#0A4BD0] px-2.5 py-1.5 text-[11px] font-bold text-white shadow transition-colors"
      >
        <Download className="w-3 h-3" />
        <span>Install</span>
      </button>
    );
  }

  // Desktop Header Variant
  if (isInstalled) {
    return (
      <span
        data-testid="pwa-desktop-installed-badge"
        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3 py-1.5 text-xs font-bold text-emerald-200 whitespace-nowrap"
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        <span>App Installed</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void triggerInstall()}
      data-testid="pwa-desktop-install-btn"
      className="inline-flex items-center gap-1.5 rounded-full bg-[#0D5EF4] hover:bg-[#0A4BD0] px-3.5 py-2 text-xs font-bold text-white shadow-[0_6px_16px_rgba(13,94,244,0.35)] whitespace-nowrap transition-colors"
    >
      <Download className="w-3.5 h-3.5" />
      <span>Install App</span>
    </button>
  );
}
