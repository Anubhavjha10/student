"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface SplashScreenProps {
  /** Controls visibility when used as a controlled overlay. Defaults to true. */
  isVisible?: boolean;
  /** Called once the exit transition finishes (or immediately if dismissed). */
  onComplete?: () => void;
  /** Total active duration in milliseconds before starting the exit fade (default: 3500ms). */
  durationMs?: number;
  /** Path to the original brand logo asset. */
  logoSrc?: string;
  /** Primary brand title displayed during Scene 4. */
  brandName?: string;
  /** Tagline displayed beneath the brand title. */
  tagline?: string;
  /** Subtle context label shown above/below on widescreen or portal context. */
  portalLabel?: string;
  /** Allow pressing Escape to dismiss early. Defaults to true. */
  dismissOnEscape?: boolean;
}

interface ParticleConfig {
  id: number;
  x: string;
  y: string;
  size: number;
  color: string;
  duration: number;
  delay: number;
  desktopOnly?: boolean;
}

const PARTICLES: ParticleConfig[] = [
  { id: 1, x: "14%", y: "74%", size: 2.5, color: "#60A5FA", duration: 4.8, delay: 0.1 },
  { id: 2, x: "24%", y: "28%", size: 2, color: "#2DD4BF", duration: 5.2, delay: 0.4 },
  { id: 3, x: "78%", y: "32%", size: 2.5, color: "#FCCF5A", duration: 5.0, delay: 0.2 },
  { id: 4, x: "84%", y: "72%", size: 2, color: "#38BDF8", duration: 4.6, delay: 0.5 },
  { id: 5, x: "36%", y: "82%", size: 2, color: "#2DD4BF", duration: 5.4, delay: 0.3 },
  { id: 6, x: "66%", y: "80%", size: 2.5, color: "#60A5FA", duration: 4.9, delay: 0.6 },
  { id: 7, x: "18%", y: "48%", size: 1.75, color: "#FDE68A", duration: 5.5, delay: 0.25 },
  { id: 8, x: "82%", y: "52%", size: 1.75, color: "#2DD4BF", duration: 5.1, delay: 0.45 },
  { id: 9, x: "45%", y: "18%", size: 2, color: "#93C5FD", duration: 5.3, delay: 0.35 },
  { id: 10, x: "58%", y: "20%", size: 2, color: "#FCCF5A", duration: 4.7, delay: 0.55 },
  { id: 11, x: "10%", y: "34%", size: 2, color: "#38BDF8", duration: 5.6, delay: 0.2, desktopOnly: true },
  { id: 12, x: "90%", y: "38%", size: 2, color: "#2DD4BF", duration: 5.2, delay: 0.4, desktopOnly: true },
  { id: 13, x: "28%", y: "64%", size: 2, color: "#FCCF5A", duration: 4.9, delay: 0.15, desktopOnly: true },
  { id: 14, x: "72%", y: "62%", size: 2, color: "#60A5FA", duration: 5.4, delay: 0.35, desktopOnly: true },
  { id: 15, x: "12%", y: "82%", size: 2.5, color: "#2DD4BF", duration: 5.0, delay: 0.5, desktopOnly: true },
  { id: 16, x: "88%", y: "80%", size: 2.5, color: "#60A5FA", duration: 4.8, delay: 0.25, desktopOnly: true },
];

const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function SplashScreen({
  isVisible = true,
  onComplete,
  durationMs = 3500,
  logoSrc = "/DEC-logo.png",
  brandName = "DualEdge Careers",
  tagline = "Zero Missed Opportunities.",
  portalLabel = "Student Portal",
  dismissOnEscape = true,
}: SplashScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const [exiting, setExiting] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const completedRef = useRef(false);

  const triggerExit = React.useCallback(() => {
    setExiting((prev) => (prev ? prev : true));
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    // Reduced-motion users get a calm, brief static presentation (~950ms)
    const activeTime = prefersReducedMotion
      ? Math.min(durationMs, 950)
      : durationMs;

    const timer = window.setTimeout(() => {
      triggerExit();
    }, activeTime);

    return () => window.clearTimeout(timer);
  }, [durationMs, isVisible, prefersReducedMotion, triggerExit]);

  useEffect(() => {
    if (!isVisible || !dismissOnEscape) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        triggerExit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissOnEscape, isVisible, triggerExit]);

  const handleExitComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete?.();
  };

  const showOverlay = isVisible && !exiting;

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {showOverlay && (
        <motion.div
          key="dualedge-splash-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`${brandName} ${portalLabel} loading screen`}
          data-testid="dec-splash-screen"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.25 } }
              : {
                  opacity: 0,
                  scale: 1.015,
                  transition: { duration: 0.45, ease: EASE_CINEMATIC },
                }
          }
          className="fixed inset-0 z-[9999] h-dvh w-screen overflow-hidden select-none flex flex-col items-center justify-center bg-[#030D1C] text-white"
        >
          {/* SCENE 1: Deep Midnight Navy Backdrop & Atmospheric Blue/Teal Lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 88% 72% at 50% 44%, #081C38 0%, #041124 56%, #020813 100%)",
            }}
          />

          {/* Subtle Blue Atmospheric Glow (Left / Lower-Center) */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: prefersReducedMotion ? 0.85 : 0, scale: 0.9 }}
            animate={{ opacity: 0.85, scale: 1 }}
            transition={{ duration: prefersReducedMotion ? 0 : 1.0, ease: EASE_CINEMATIC }}
            className="pointer-events-none absolute -left-24 top-1/4 h-[340px] w-[340px] md:h-[540px] md:w-[540px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(13, 94, 244, 0.22) 0%, rgba(13, 94, 244, 0.06) 45%, transparent 72%)",
            }}
          />

          {/* Subtle Teal Atmospheric Glow (Right / Upper-Center) */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: prefersReducedMotion ? 0.8 : 0, scale: 0.9 }}
            animate={{ opacity: 0.8, scale: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 1.05,
              delay: prefersReducedMotion ? 0 : 0.12,
              ease: EASE_CINEMATIC,
            }}
            className="pointer-events-none absolute -right-24 bottom-1/4 h-[340px] w-[340px] md:h-[540px] md:w-[540px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(13, 148, 136, 0.2) 0%, rgba(20, 184, 166, 0.05) 45%, transparent 72%)",
            }}
          />

          {/* Desktop Architectural Grid & Horizon Hairlines (Spacious Desktop Composition) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden md:block"
          >
            {/* Horizontal horizon axis */}
            <motion.div
              initial={{ scaleX: prefersReducedMotion ? 1 : 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 1.2, ease: EASE_CINEMATIC }}
              className="absolute left-0 right-0 top-1/2 -translate-y-10 h-px origin-center"
              style={{
                background:
                  "linear-gradient(90deg, transparent 5%, rgba(56, 189, 248, 0.1) 28%, rgba(252, 207, 90, 0.16) 50%, rgba(45, 212, 191, 0.1) 72%, transparent 95%)",
              }}
            />

            {/* Subtle architectural framing corners */}
            <motion.div
              initial={{ opacity: prefersReducedMotion ? 0.5 : 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.9, delay: 0.2 }}
              className="absolute inset-8 lg:inset-12 rounded-3xl border border-white/[0.04]"
            />
          </div>

          {/* Subtle Micro-Particles (GPU-only CSS animation, skipped under reduced-motion) */}
          {!prefersReducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {PARTICLES.map((p) => (
                <span
                  key={p.id}
                  className={`dec-splash-particle absolute rounded-full ${
                    p.desktopOnly ? "hidden md:block" : "block"
                  }`}
                  style={
                    {
                      left: p.x,
                      top: p.y,
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      backgroundColor: p.color,
                      "--dec-p-duration": `${p.duration}s`,
                      "--dec-p-delay": `${p.delay}s`,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {/* SCENE 2: "Two Paths. One Destination." Converging Light Trails */}
          {!prefersReducedMotion && (
            <>
              {/* Mobile Vertical Stage Light Trails */}
              <svg
                aria-hidden="true"
                viewBox="0 0 400 720"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                className="pointer-events-none absolute inset-0 h-full w-full md:hidden"
              >
                <defs>
                  <linearGradient id="decTrailLeftMob" x1="0%" y1="65%" x2="65%" y2="35%">
                    <stop offset="0%" stopColor="#0D5EF4" stopOpacity="0" />
                    <stop offset="45%" stopColor="#3B82F6" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.95" />
                  </linearGradient>
                  <linearGradient id="decTrailRightMob" x1="100%" y1="65%" x2="35%" y2="35%">
                    <stop offset="0%" stopColor="#0D9488" stopOpacity="0" />
                    <stop offset="45%" stopColor="#14B8A6" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                {/* Left Royal-Blue Pathway */}
                <motion.path
                  d="M -20 450 C 55 430, 110 385, 165 345 C 205 315, 240 278, 200 245 C 165 216, 128 242, 130 292"
                  stroke="url(#decTrailLeftMob)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: [0, 1, 1],
                    opacity: [0, 0.95, 0.24],
                  }}
                  transition={{
                    duration: 1.65,
                    delay: 0.42,
                    times: [0, 0.72, 1],
                    ease: EASE_CINEMATIC,
                  }}
                />
                <motion.path
                  d="M -20 462 C 60 442, 118 395, 170 353 C 208 323, 242 284, 200 250"
                  stroke="url(#decTrailLeftMob)"
                  strokeWidth="1"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: [0, 1, 1],
                    opacity: [0, 0.5, 0.1],
                  }}
                  transition={{
                    duration: 1.55,
                    delay: 0.48,
                    times: [0, 0.72, 1],
                    ease: EASE_CINEMATIC,
                  }}
                />

                {/* Right Deep-Teal Pathway */}
                <motion.path
                  d="M 420 450 C 345 430, 290 385, 235 345 C 195 315, 160 278, 200 245 C 235 216, 272 242, 270 292"
                  stroke="url(#decTrailRightMob)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: [0, 1, 1],
                    opacity: [0, 0.95, 0.24],
                  }}
                  transition={{
                    duration: 1.65,
                    delay: 0.42,
                    times: [0, 0.72, 1],
                    ease: EASE_CINEMATIC,
                  }}
                />
                <motion.path
                  d="M 420 462 C 340 442, 282 395, 230 353 C 192 323, 158 284, 200 250"
                  stroke="url(#decTrailRightMob)"
                  strokeWidth="1"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: [0, 1, 1],
                    opacity: [0, 0.5, 0.1],
                  }}
                  transition={{
                    duration: 1.55,
                    delay: 0.48,
                    times: [0, 0.72, 1],
                    ease: EASE_CINEMATIC,
                  }}
                />
              </svg>

              {/* Desktop Widescreen Stage Light Trails */}
              <svg
                aria-hidden="true"
                viewBox="0 0 1200 720"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
              >
                <defs>
                  <linearGradient id="decTrailLeftDesk" x1="0%" y1="60%" x2="55%" y2="40%">
                    <stop offset="0%" stopColor="#0D5EF4" stopOpacity="0" />
                    <stop offset="38%" stopColor="#2563EB" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.95" />
                  </linearGradient>
                  <linearGradient id="decTrailRightDesk" x1="100%" y1="60%" x2="45%" y2="40%">
                    <stop offset="0%" stopColor="#0F766E" stopOpacity="0" />
                    <stop offset="38%" stopColor="#0D9488" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                {/* Left Wide Pathway */}
                <motion.path
                  d="M -40 430 C 190 425, 360 390, 520 330 C 590 302, 635 268, 600 232 C 568 198, 505 224, 504 282"
                  stroke="url(#decTrailLeftDesk)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: [0, 1, 1],
                    opacity: [0, 0.95, 0.22],
                  }}
                  transition={{
                    duration: 1.7,
                    delay: 0.42,
                    times: [0, 0.72, 1],
                    ease: EASE_CINEMATIC,
                  }}
                />
                <motion.path
                  d="M -40 446 C 195 440, 368 402, 526 340 C 594 312, 638 276, 600 238"
                  stroke="url(#decTrailLeftDesk)"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: [0, 1, 1],
                    opacity: [0, 0.48, 0.1],
                  }}
                  transition={{
                    duration: 1.6,
                    delay: 0.48,
                    times: [0, 0.72, 1],
                    ease: EASE_CINEMATIC,
                  }}
                />

                {/* Right Wide Pathway */}
                <motion.path
                  d="M 1240 430 C 1010 425, 840 390, 680 330 C 610 302, 565 268, 600 232 C 632 198, 695 224, 696 282"
                  stroke="url(#decTrailRightDesk)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: [0, 1, 1],
                    opacity: [0, 0.95, 0.22],
                  }}
                  transition={{
                    duration: 1.7,
                    delay: 0.42,
                    times: [0, 0.72, 1],
                    ease: EASE_CINEMATIC,
                  }}
                />
                <motion.path
                  d="M 1240 446 C 1005 440, 832 402, 674 340 C 606 312, 562 276, 600 238"
                  stroke="url(#decTrailRightDesk)"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: [0, 1, 1],
                    opacity: [0, 0.48, 0.1],
                  }}
                  transition={{
                    duration: 1.6,
                    delay: 0.48,
                    times: [0, 0.72, 1],
                    ease: EASE_CINEMATIC,
                  }}
                />
              </svg>
            </>
          )}

          {/* MAIN CENTER STAGE: Responsive Mobile Vertical vs Desktop Widescreen Lockup */}
          <div className="relative z-10 flex w-full max-w-4xl flex-col items-center justify-center px-6 py-8 md:px-12">
            {/* Subtle Portal Eyebrow Badge (Desktop spacious framing, subtle on mobile) */}
            <motion.div
              initial={{ opacity: prefersReducedMotion ? 0.85 : 0, y: prefersReducedMotion ? 0 : -8 }}
              animate={{ opacity: 0.85, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.65,
                delay: prefersReducedMotion ? 0 : 0.35,
                ease: EASE_CINEMATIC,
              }}
              className="mb-5 md:mb-7 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-200/85"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#FCCF5A]" />
              <span>{portalLabel}</span>
            </motion.div>

            {/* LOGO STAGE & LUMINOUS CREST */}
            <div className="relative flex items-center justify-center">
              {/* Outer Ambient Halo Behind Crest */}
              <motion.div
                aria-hidden="true"
                initial={{
                  opacity: prefersReducedMotion ? 0.75 : 0,
                  scale: prefersReducedMotion ? 1 : 0.8,
                }}
                animate={{ opacity: 0.75, scale: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 1.0,
                  delay: prefersReducedMotion ? 0 : 0.95,
                  ease: EASE_CINEMATIC,
                }}
                className="pointer-events-none absolute -inset-6 md:-inset-10 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(13, 94, 244, 0.24) 0%, rgba(13, 148, 136, 0.16) 45%, transparent 72%)",
                }}
              />

              {/* Desktop Secondary Orbital Ring */}
              <motion.div
                aria-hidden="true"
                initial={{
                  opacity: prefersReducedMotion ? 0.35 : 0,
                  scale: prefersReducedMotion ? 1 : 0.9,
                }}
                animate={{ opacity: 0.35, scale: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 1.0,
                  delay: prefersReducedMotion ? 0 : 1.15,
                  ease: EASE_CINEMATIC,
                }}
                className="pointer-events-none hidden md:block absolute -inset-5 rounded-[2.25rem] border border-sky-300/15"
              />

              {/* Outer Beveled Glass Housing + Luminous Pearl-Porcelain Crest Card */}
              <motion.div
                initial={{
                  opacity: prefersReducedMotion ? 1 : 0,
                  scale: prefersReducedMotion ? 1 : 0.88,
                }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.85,
                  delay: prefersReducedMotion ? 0 : 1.0,
                  ease: EASE_CINEMATIC,
                }}
                className="relative rounded-[2rem] md:rounded-[2.35rem] p-1.5 md:p-2 bg-white/[0.06] border border-white/15 shadow-[0_24px_64px_rgba(2,10,24,0.72),0_0_36px_rgba(56,189,248,0.16)]"
              >
                <div
                  className="relative h-36 w-40 sm:h-40 sm:w-44 md:h-48 md:w-52 lg:h-52 lg:w-56 rounded-[1.55rem] md:rounded-[1.85rem] overflow-hidden border border-white/70"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 28%, #FFFFFF 0%, #F7FAFF 72%, #E8F1FF 100%)",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.95)",
                  }}
                >
                {/* Animated Perimeter Light Stroke Around Crest */}
                {!prefersReducedMotion && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 100"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <linearGradient id="decCrestStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#0D5EF4" stopOpacity="0.65" />
                        <stop offset="50%" stopColor="#0D9488" stopOpacity="0.65" />
                        <stop offset="100%" stopColor="#FCCF5A" stopOpacity="0.85" />
                      </linearGradient>
                    </defs>
                    <motion.rect
                      x="1.5"
                      y="1.5"
                      width="97"
                      height="97"
                      rx="16"
                      fill="none"
                      stroke="url(#decCrestStroke)"
                      strokeWidth="1.2"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: [0, 0.9, 0.35] }}
                      transition={{
                        duration: 1.1,
                        delay: 1.1,
                        times: [0, 0.65, 1],
                        ease: EASE_CINEMATIC,
                      }}
                    />
                  </svg>
                )}

                {/* SCENE 3: Golden Upward Beam + Golden Peak Aura */}
                {!prefersReducedMotion && (
                  <>
                    {/* Upward Golden Light Beam travelling along central axis to the peak */}
                    <motion.div
                      aria-hidden="true"
                      initial={{ y: "85%", opacity: 0 }}
                      animate={{ y: "-25%", opacity: [0, 0.9, 0] }}
                      transition={{
                        duration: 0.72,
                        delay: 1.68,
                        times: [0, 0.45, 1],
                        ease: EASE_CINEMATIC,
                      }}
                      className="pointer-events-none absolute left-1/2 top-[18%] h-24 w-3 -translate-x-1/2 rounded-full"
                      style={{
                        background:
                          "linear-gradient(to top, transparent, rgba(252, 207, 90, 0.85), rgba(254, 240, 138, 0.95))",
                      }}
                    />

                    {/* Focused Golden Peak Glow behind/over the golden apex (DEC-logo.png peak sits ~24%-39% from top) */}
                    <motion.div
                      aria-hidden="true"
                      initial={{ opacity: 0, scale: 0.55 }}
                      animate={{ opacity: [0, 0.85, 0.42], scale: [0.55, 1.12, 1] }}
                      transition={{
                        duration: 0.85,
                        delay: 1.92,
                        times: [0, 0.45, 1],
                        ease: EASE_CINEMATIC,
                      }}
                      className="pointer-events-none absolute left-1/2 top-[29%] h-20 w-20 md:h-24 md:w-24 -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        background:
                          "radial-gradient(circle, rgba(252, 207, 90, 0.65) 0%, rgba(245, 158, 11, 0.22) 48%, transparent 74%)",
                      }}
                    />
                  </>
                )}

                {/* ORIGINAL DEC-logo.png — Exact colors, proportions, typography & design preserved */}
                <motion.div
                  initial={{
                    opacity: prefersReducedMotion ? 1 : 0,
                    scale: prefersReducedMotion ? 1 : 0.93,
                    clipPath: prefersReducedMotion
                      ? "inset(0% 0% 0% 0%)"
                      : "inset(14% 0% 0% 0%)",
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    clipPath: "inset(0% 0% 0% 0%)",
                  }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.8,
                    delay: prefersReducedMotion ? 0 : 1.18,
                    ease: EASE_CINEMATIC,
                  }}
                  className="relative z-10 flex h-full w-full items-center justify-center p-2.5 sm:p-3 md:p-3.5"
                >
                  {!logoError ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoSrc}
                      alt={`${brandName} Logo`}
                      width={1600}
                      height={1600}
                      loading="eager"
                      decoding="sync"
                      fetchPriority="high"
                      onError={() => setLogoError(true)}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center">
                      <span className="text-xl font-black tracking-tight text-[#081637]">
                        DEC
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#0D5EF4]">
                        DualEdge
                      </span>
                    </div>
                  )}
                </motion.div>

                {/* Crisp Apex Glint at Peak Tip */}
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0, scale: 0, rotate: 0 }}
                    animate={{
                      opacity: [0, 0.95, 0],
                      scale: [0.2, 1.15, 0.4],
                      rotate: [0, 45, 90],
                    }}
                    transition={{
                      duration: 0.75,
                      delay: 2.02,
                      times: [0, 0.4, 1],
                      ease: "easeOut",
                    }}
                    className="pointer-events-none absolute left-1/2 top-[24.5%] z-20 h-4 w-4 -translate-x-1/2 -translate-y-1/2"
                  >
                    <span className="absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 rounded-full bg-amber-200" />
                    <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 rounded-full bg-amber-200" />
                  </motion.div>
                )}

                {/* SCENE 4: Specular Light Sweep Across Crest */}
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: "-130%" }}
                    animate={{ x: "140%" }}
                    transition={{
                      duration: 0.72,
                      delay: 2.78,
                      ease: [0.4, 0, 0.2, 1],
                    }}
                    className="pointer-events-none absolute inset-y-0 w-2/3 z-30"
                    style={{
                      background:
                        "linear-gradient(108deg, transparent 15%, rgba(255, 255, 255, 0.45) 48%, rgba(252, 207, 90, 0.22) 56%, transparent 85%)",
                    }}
                  />
                )}
                </div>
              </motion.div>
            </div>

            {/* SCENE 4: Brand Name & Tagline Introduction */}
            <div className="relative mt-7 md:mt-9 flex flex-col items-center text-center overflow-hidden">
              {/* Brand Name */}
              <motion.h1
                initial={{
                  opacity: prefersReducedMotion ? 1 : 0,
                  y: prefersReducedMotion ? 0 : 14,
                }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.6,
                  delay: prefersReducedMotion ? 0 : 2.24,
                  ease: EASE_CINEMATIC,
                }}
                className="text-[1.7rem] sm:text-[2.05rem] md:text-[2.5rem] lg:text-[2.85rem] font-extrabold tracking-[-0.02em] leading-tight text-white"
              >
                {brandName}
              </motion.h1>

              {/* Refined Dual-Tone Divider (Blue -> Teal -> Gold) */}
              <motion.div
                aria-hidden="true"
                initial={{
                  scaleX: prefersReducedMotion ? 1 : 0,
                  opacity: prefersReducedMotion ? 1 : 0,
                }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.52,
                  delay: prefersReducedMotion ? 0 : 2.4,
                  ease: EASE_CINEMATIC,
                }}
                className="my-3 md:my-3.5 h-[2px] w-20 md:w-28 origin-center rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, #0D5EF4 0%, #14B8A6 50%, #FCCF5A 100%)",
                }}
              />

              {/* Tagline */}
              <motion.p
                initial={{
                  opacity: prefersReducedMotion ? 1 : 0,
                  y: prefersReducedMotion ? 0 : 10,
                }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.55,
                  delay: prefersReducedMotion ? 0 : 2.5,
                  ease: EASE_CINEMATIC,
                }}
                className="text-sm sm:text-base md:text-lg font-semibold tracking-[0.06em] text-amber-200/95"
              >
                {tagline}
              </motion.p>

              {/* Subtle Typography Light Sweep */}
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  initial={{ x: "-120%", opacity: 0 }}
                  animate={{ x: "120%", opacity: [0, 0.75, 0] }}
                  transition={{
                    duration: 0.78,
                    delay: 2.86,
                    times: [0, 0.5, 1],
                    ease: [0.4, 0, 0.2, 1],
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/2"
                  style={{
                    background:
                      "linear-gradient(105deg, transparent 15%, rgba(252, 207, 90, 0.16) 50%, transparent 85%)",
                  }}
                />
              )}
            </div>
          </div>

          {/* Subtle Minimalist Progress Hairline at Bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-7 md:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          >
            <div className="h-[2px] w-24 md:w-32 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : durationMs / 1000,
                  ease: "linear",
                }}
                className="h-full w-full origin-left rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, #0D5EF4 0%, #14B8A6 55%, #FCCF5A 100%)",
                }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
