"use client";

import React, { useCallback, useEffect, useState } from "react";
import SplashScreen from "@/components/splash/SplashScreen";

export const SPLASH_STORAGE_KEY = "dualedge_portal_splash_seen_v1";

export default function PortalSplashGate() {
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(SPLASH_STORAGE_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) {
      document.documentElement.dataset.decSplash = "done";
      return;
    }

    setShowSplash(true);
  }, []);

  useEffect(() => {
    if (!showSplash) return;
    document.documentElement.dataset.decSplash = "done";
  }, [showSplash]);

  const handleComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(SPLASH_STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions (e.g., private browsing)
    }
    document.documentElement.dataset.decSplash = "done";
    setShowSplash(false);
  }, []);

  if (!showSplash) return null;

  return <SplashScreen isVisible={showSplash} onComplete={handleComplete} />;
}
