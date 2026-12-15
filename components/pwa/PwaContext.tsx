"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export type PwaPlatform = "ios" | "android" | "desktop";

export type InstallTriggerResult =
  | "accepted"
  | "dismissed"
  | "instructions"
  | "already-installed";

const INSTALLED_STORAGE_KEY = "dualedge_pwa_installed_v1";
const PROMO_DISMISSED_KEY = "dualedge_pwa_promo_dismissed_v1";

interface PwaContextValue {
  hydrated: boolean;
  isStandalone: boolean;
  isInstalled: boolean;
  canPromptInstall: boolean;
  platform: PwaPlatform;
  promoDismissed: boolean;
  instructionsOpen: boolean;
  openInstructions: () => void;
  closeInstructions: () => void;
  dismissPromo: () => void;
  triggerInstall: () => Promise<InstallTriggerResult>;
}

const PwaContext = createContext<PwaContextValue | null>(null);

function detectPlatform(): PwaPlatform {
  if (typeof window === "undefined") return "desktop";
  const ua = window.navigator.userAgent || "";
  const touchPoints = window.navigator.maxTouchPoints || 0;
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && touchPoints > 1)) {
    return "ios";
  }
  if (/android/i.test(ua)) {
    return "android";
  }
  return "desktop";
}

export function checkStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const mediaStandalone = window.matchMedia(
    "(display-mode: standalone)"
  ).matches;
  const iosStandalone =
    (window.navigator as Navigator & { standalone?: boolean }).standalone ===
    true;
  return mediaStandalone || iosStandalone;
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [platform, setPlatform] = useState<PwaPlatform>("desktop");
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [canPromptInstall, setCanPromptInstall] = useState(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const detectedPlatform = detectPlatform();
    const standalone = checkStandalone();
    setPlatform(detectedPlatform);
    setIsStandalone(standalone);

    let storedInstalled = false;
    let storedDismissed = false;
    try {
      storedInstalled =
        window.localStorage.getItem(INSTALLED_STORAGE_KEY) === "1";
      storedDismissed =
        window.localStorage.getItem(PROMO_DISMISSED_KEY) === "1";
    } catch {
      // Ignore storage access errors
    }

    if (standalone) {
      setIsInstalled(true);
      try {
        window.localStorage.setItem(INSTALLED_STORAGE_KEY, "1");
      } catch {}
    } else if (storedInstalled) {
      setIsInstalled(true);
    }

    setPromoDismissed(storedDismissed);
    setHydrated(true);

    const displayMediaQuery = window.matchMedia("(display-mode: standalone)");
    const onDisplayModeChange = () => {
      const nextStandalone = checkStandalone();
      setIsStandalone(nextStandalone);
      if (nextStandalone) {
        setIsInstalled(true);
      }
    };

    if (typeof displayMediaQuery.addEventListener === "function") {
      displayMediaQuery.addEventListener("change", onDisplayModeChange);
    } else if (typeof displayMediaQuery.addListener === "function") {
      displayMediaQuery.addListener(onDisplayModeChange);
    }

    const cleanupMediaListener = () => {
      if (typeof displayMediaQuery.removeEventListener === "function") {
        displayMediaQuery.removeEventListener("change", onDisplayModeChange);
      } else if (typeof displayMediaQuery.removeListener === "function") {
        displayMediaQuery.removeListener(onDisplayModeChange);
      }
    };

    // Register Service Worker for the Student Portal
    if ("serviceWorker" in window.navigator) {
      let swReg: ServiceWorkerRegistration | undefined;

      window.navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((registration) => {
          swReg = registration;
          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (
                newWorker.state === "installed" &&
                window.navigator.serviceWorker.controller
              ) {
                newWorker.postMessage({ type: "SKIP_WAITING" });
              }
            });
          });
        })
        .catch(() => {
          // Graceful fallback if SW registration is blocked or unsupported
        });

      const onVisibilityChange = () => {
        if (document.visibilityState === "visible" && swReg) {
          void swReg.update().catch(() => {});
        }
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      // Listen for native beforeinstallprompt
      const handleBeforeInstallPrompt = (e: Event) => {
        e.preventDefault();
        deferredPromptRef.current = e as BeforeInstallPromptEvent;
        setCanPromptInstall(true);
        // If browser fires beforeinstallprompt while not standalone, app is installable (not currently installed)
        if (!checkStandalone()) {
          setIsInstalled(false);
          try {
            window.localStorage.removeItem(INSTALLED_STORAGE_KEY);
          } catch {}
        }
      };

      const handleAppInstalled = () => {
        deferredPromptRef.current = null;
        setCanPromptInstall(false);
        setIsInstalled(true);
        setInstructionsOpen(false);
        try {
          window.localStorage.setItem(INSTALLED_STORAGE_KEY, "1");
        } catch {}
      };

      window.addEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.addEventListener("appinstalled", handleAppInstalled);

      return () => {
        cleanupMediaListener();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        window.removeEventListener(
          "beforeinstallprompt",
          handleBeforeInstallPrompt
        );
        window.removeEventListener("appinstalled", handleAppInstalled);
      };
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e as BeforeInstallPromptEvent;
      setCanPromptInstall(true);
    };
    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      setCanPromptInstall(false);
      setIsInstalled(true);
      setInstructionsOpen(false);
      try {
        window.localStorage.setItem(INSTALLED_STORAGE_KEY, "1");
      } catch {}
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      cleanupMediaListener();
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const dismissPromo = useCallback(() => {
    setPromoDismissed(true);
    try {
      window.localStorage.setItem(PROMO_DISMISSED_KEY, "1");
    } catch {}
  }, []);

  const openInstructions = useCallback(() => setInstructionsOpen(true), []);
  const closeInstructions = useCallback(() => setInstructionsOpen(false), []);

  const triggerInstall = useCallback(async (): Promise<InstallTriggerResult> => {
    if (isInstalled) {
      return "already-installed";
    }

    const promptEvent = deferredPromptRef.current;
    if (promptEvent) {
      deferredPromptRef.current = null;
      setCanPromptInstall(false);
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        return choice.outcome === "accepted" ? "accepted" : "dismissed";
      } catch {
        setInstructionsOpen(true);
        return "instructions";
      }
    }

    setInstructionsOpen(true);
    return "instructions";
  }, [isInstalled]);

  return (
    <PwaContext.Provider
      value={{
        hydrated,
        isStandalone,
        isInstalled,
        canPromptInstall,
        platform,
        promoDismissed,
        instructionsOpen,
        openInstructions,
        closeInstructions,
        dismissPromo,
        triggerInstall,
      }}
    >
      {children}
    </PwaContext.Provider>
  );
}

export function usePwa(): PwaContextValue {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error("usePwa must be used inside PwaProvider");
  }
  return ctx;
}
