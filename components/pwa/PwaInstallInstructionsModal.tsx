"use client";

import React, { useEffect } from "react";
import { MoreVertical, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { usePwa } from "@/components/pwa/PwaContext";

export default function PwaInstallInstructionsModal() {
  const { instructionsOpen, closeInstructions, platform } = usePwa();

  useEffect(() => {
    if (!instructionsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeInstructions();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [instructionsOpen, closeInstructions]);

  if (!instructionsOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="How to install DualEdge Careers App"
      data-testid="pwa-instructions-modal"
      className="fixed inset-0 z-[100] bg-[#020C1E]/70 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
      onClick={closeInstructions}
    >
      <div
        className="w-full max-w-md bg-white text-[#0B1C39] rounded-[26px] p-6 sm:p-7 shadow-[0_24px_70px_rgba(2,10,28,0.45)] space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#F4F8FF] border border-slate-200 p-1.5 shrink-0 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/DEC-logo.png"
                alt="DualEdge Careers Logo"
                width={44}
                height={44}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#0D5EF4] bg-[#EBF3FF] px-2.5 py-0.5 rounded-full">
                Install App
              </span>
              <h2 className="text-lg font-extrabold text-[#0B1C39] mt-0.5">
                {platform === "ios"
                  ? "Install on iPhone / iPad"
                  : platform === "android"
                    ? "Install on Android"
                    : "Install on Desktop"}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closeInstructions}
            aria-label="Close installation instructions"
            className="p-1.5 rounded-full text-slate-400 hover:text-[#0B1C39] hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {platform === "ios" ? (
          <ol className="space-y-3 text-xs sm:text-sm text-[#5C6B7F]">
            <li className="flex items-start gap-3 rounded-2xl bg-[#F8FAFF] border border-slate-200/80 p-3">
              <div className="w-8 h-8 rounded-xl bg-[#EBF3FF] text-[#0D5EF4] flex items-center justify-center shrink-0">
                <Share className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-[#0B1C39]">1. Tap the Share button</p>
                <p className="text-xs mt-0.5">
                  In Safari, tap the <strong>Share</strong> icon in the bottom or
                  top toolbar.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-2xl bg-[#F8FAFF] border border-slate-200/80 p-3">
              <div className="w-8 h-8 rounded-xl bg-[#EBF3FF] text-[#0D5EF4] flex items-center justify-center shrink-0">
                <PlusSquare className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-[#0B1C39]">
                  2. Select &ldquo;Add to Home Screen&rdquo;
                </p>
                <p className="text-xs mt-0.5">
                  Scroll down the share sheet and tap{" "}
                  <strong>Add to Home Screen</strong>.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-2xl bg-[#F8FAFF] border border-slate-200/80 p-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-[#0B1C39]">3. Tap &ldquo;Add&rdquo;</p>
                <p className="text-xs mt-0.5">
                  Confirm in the top-right corner to add{" "}
                  <strong>DualEdge</strong> to your home screen.
                </p>
              </div>
            </li>
          </ol>
        ) : platform === "android" ? (
          <ol className="space-y-3 text-xs sm:text-sm text-[#5C6B7F]">
            <li className="flex items-start gap-3 rounded-2xl bg-[#F8FAFF] border border-slate-200/80 p-3">
              <div className="w-8 h-8 rounded-xl bg-[#EBF3FF] text-[#0D5EF4] flex items-center justify-center shrink-0">
                <MoreVertical className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-[#0B1C39]">
                  1. Open Browser Menu (⋮)
                </p>
                <p className="text-xs mt-0.5">
                  Tap the menu icon in the top-right corner of Chrome or Edge.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-2xl bg-[#F8FAFF] border border-slate-200/80 p-3">
              <div className="w-8 h-8 rounded-xl bg-[#EBF3FF] text-[#0D5EF4] flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-[#0B1C39]">
                  2. Tap &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;
                </p>
                <p className="text-xs mt-0.5">
                  Confirm installation to launch DualEdge Careers directly as an
                  app.
                </p>
              </div>
            </li>
          </ol>
        ) : (
          <div className="space-y-3 text-xs sm:text-sm text-[#5C6B7F]">
            <div className="flex items-start gap-3 rounded-2xl bg-[#F8FAFF] border border-slate-200/80 p-3.5">
              <div className="w-8 h-8 rounded-xl bg-[#EBF3FF] text-[#0D5EF4] flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-[#0B1C39]">
                  Install from Your Browser Address Bar or Menu
                </p>
                <p className="text-xs mt-1 leading-relaxed">
                  In Google Chrome or Microsoft Edge, click the{" "}
                  <strong>Install</strong> icon on the right side of the address
                  bar, or open the browser menu →{" "}
                  <strong>Save and share / Apps → Install DualEdge Careers</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={closeInstructions}
          className="w-full bg-[#0B57F0] hover:bg-[#0947C8] text-white text-sm font-bold py-3 rounded-xl transition-colors"
        >
          Got It
        </button>
      </div>
    </div>
  );
}
