"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Smartphone, Sparkles, X } from "lucide-react";
import { usePwa } from "@/components/pwa/PwaContext";

export default function LoginInstallPromoModal() {
  const {
    hydrated,
    isInstalled,
    isStandalone,
    promoDismissed,
    dismissPromo,
    triggerInstall,
  } = usePwa();

  const [visible, setVisible] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (!hydrated || isInstalled || isStandalone || promoDismissed) {
      setVisible(false);
      return;
    }

    let cancelled = false;
    let showTimer: number | undefined;

    const scheduleShow = () => {
      if (cancelled) return;
      showTimer = window.setTimeout(() => {
        if (!cancelled) setVisible(true);
      }, 450);
    };

    // Wait for any active splash screen to clear before presenting the promo
    if (document.documentElement.dataset.decSplash === "active") {
      const interval = window.setInterval(() => {
        if (document.documentElement.dataset.decSplash !== "active") {
          window.clearInterval(interval);
          scheduleShow();
        }
      }, 200);
      return () => {
        cancelled = true;
        window.clearInterval(interval);
        if (showTimer) window.clearTimeout(showTimer);
      };
    }

    scheduleShow();
    return () => {
      cancelled = true;
      if (showTimer) window.clearTimeout(showTimer);
    };
  }, [hydrated, isInstalled, isStandalone, promoDismissed]);

  const handleMaybeLater = () => {
    setVisible(false);
    dismissPromo();
  };

  const handleInstallClick = async () => {
    setInstalling(true);
    try {
      const result = await triggerInstall();
      setVisible(false);
      if (result === "dismissed") {
        dismissPromo();
      }
    } finally {
      setInstalling(false);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="pwa-login-promo"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-promo-heading"
          data-testid="pwa-login-promo-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[90] bg-[#020C1E]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
          onClick={handleMaybeLater}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[400px] bg-white text-[#0B1C39] rounded-[26px] p-6 sm:p-7 shadow-[0_26px_75px_rgba(2,8,23,0.52)] border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleMaybeLater}
              aria-label="Close install promotion"
              className="absolute right-4 top-4 p-1.5 rounded-full text-slate-400 hover:text-[#0B1C39] hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* DEC App Logo & Installation Illustration */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="relative w-14 h-14 rounded-2xl bg-[#F4F8FF] border border-slate-200 p-2 shadow-xs flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/DEC-logo.png"
                  alt="DualEdge Careers App Logo"
                  width={56}
                  height={56}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0D5EF4] to-[#0284C7] text-white flex items-center justify-center shadow-[0_10px_24px_rgba(13,94,244,0.3)] relative">
                <Smartphone className="w-6 h-6" />
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#FACC15] text-[#0B1C39] flex items-center justify-center shadow-xs">
                  <Sparkles className="w-3 h-3" />
                </span>
              </div>
            </div>

            <div className="text-center space-y-2">
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#0D5EF4] bg-[#EBF3FF] px-3 py-1 rounded-full">
                DualEdge Careers App
              </span>

              <h2
                id="pwa-promo-heading"
                className="text-xl sm:text-[22px] font-extrabold text-[#0B1C39] tracking-tight"
              >
                Get the Best Experience!
              </h2>

              <p className="text-xs sm:text-[13px] text-[#5C6B7F] leading-relaxed">
                Install the DualEdge Careers App for faster access, a smoother
                experience and convenient access to your mock tests, courses and
                results.
              </p>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={installing}
                onClick={() => void handleInstallClick()}
                data-testid="pwa-promo-install-btn"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#0B57F0] hover:bg-[#0947C8] disabled:opacity-60 text-white text-sm font-bold py-3 px-4 rounded-xl shadow-[0_10px_24px_rgba(11,87,240,0.3)] transition-all"
              >
                <Download className="w-4 h-4" />
                <span>{installing ? "Opening..." : "Install App"}</span>
              </button>

              <button
                type="button"
                onClick={handleMaybeLater}
                data-testid="pwa-promo-later-btn"
                className="sm:w-auto px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFF] hover:bg-slate-100 text-xs sm:text-sm font-bold text-[#5C6B7F] hover:text-[#0B1C39] transition-colors"
              >
                Maybe Later
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
