"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  Clock,
  Eraser,
  Flag,
  LayoutGrid,
  Loader2,
  Maximize2,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import type {
  ExamSecurityViolation,
  PublicTestQuestion,
  TestPaper,
  TestQuestion,
  TestResult,
} from "@/lib/types/platform";
import { sanitizeQuestionsForExam } from "@/lib/services/backend-adapters";
import { usePlatform } from "@/lib/context/PlatformContext";
import MathText from "@/components/ui/MathText";
import {
  ExamSecurityStartScreen,
  ExamWatermarkOverlay,
  ViolationWarningModal,
} from "@/components/tests/ExamSecurityOverlay";
import {
  MAX_CHEATING_ATTEMPTS,
  VIOLATION_GRACE_SECONDS,
  clearActiveAttemptState,
  createAttemptId,
  detectActiveScreenCapture,
  exitBrowserFullscreen,
  installDisplayCaptureTracker,
  isDocumentInFullscreen,
  loadActiveAttemptState,
  requestBrowserFullscreen,
  saveActiveAttemptState,
  supportsBrowserFullscreen,
} from "@/lib/utils/exam-security";

type QuestionPaletteStatus =
  | "not_visited"
  | "not_answered"
  | "answered"
  | "marked"
  | "answered_marked";

function formatClock(totalSeconds: number) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function OnlineTestEngine({
  testPaper,
  rawQuestions = [],
  serverQuestions,
}: {
  testPaper: TestPaper;
  rawQuestions?: TestQuestion[];
  serverQuestions?: PublicTestQuestion[];
}) {
  const pathname = usePathname();
  const { submitTestAttempt, currentUser, studentProfile } = usePlatform();
  const studentId = currentUser?.id || studentProfile.userId || "guest";
  const studentLabel =
    currentUser?.fullName ||
    currentUser?.email ||
    studentProfile.fullName ||
    "Student";
  const backToTestsHref = pathname?.startsWith("/student")
    ? "/student/test-papers"
    : "/test-papers";

  const publicQuestions = useMemo(
    () =>
      serverQuestions && serverQuestions.length > 0
        ? serverQuestions
        : sanitizeQuestionsForExam(rawQuestions),
    [serverQuestions, rawQuestions]
  );

  const subjects = useMemo(
    () =>
      Array.from(
        new Set(publicQuestions.map((q) => q.subject).filter(Boolean))
      ),
    [publicQuestions]
  );

  const totalSeconds = Math.max(60, testPaper.durationMinutes * 60);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [visited, setVisited] = useState<Record<string, boolean>>(() =>
    publicQuestions[0] ? { [publicQuestions[0].id]: true } : {}
  );
  const [markedForReview, setMarkedForReview] = useState<
    Record<string, boolean>
  >({});
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<TestResult | null>(
    null
  );
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<
    "all" | "correct" | "incorrect" | "unanswered"
  >("all");

  const [attemptId, setAttemptId] = useState(() =>
    createAttemptId(testPaper.id)
  );
  const [examStarted, setExamStarted] = useState(false);
  const [starting, setStarting] = useState(false);
  const [securityHydrated, setSecurityHydrated] = useState(false);
  const [screenCaptureBlocked, setScreenCaptureBlocked] = useState(false);
  const [fullscreenBlockedMessage, setFullscreenBlockedMessage] = useState("");
  const [fullscreenSupported, setFullscreenSupported] = useState(true);

  const [cheatingAttempts, setCheatingAttempts] = useState(0);
  const [violations, setViolations] = useState<ExamSecurityViolation[]>([]);
  const [activeGraceDeadlineAtMs, setActiveGraceDeadlineAtMs] = useState<
    number | null
  >(null);
  const [graceSecondsLeft, setGraceSecondsLeft] = useState(
    VIOLATION_GRACE_SECONDS
  );
  const [activeViolationReason, setActiveViolationReason] = useState("");
  const [restoreError, setRestoreError] = useState("");

  const submissionInFlightRef = useRef(false);
  const intentionalFullscreenTransitionRef = useRef(false);
  const lastViolationEventMsRef = useRef(0);
  const blurTimerRef = useRef<number | null>(null);
  const startedAtMsRef = useRef<number>(Date.now());

  const cheatingAttemptsRef = useRef(0);
  const violationsRef = useRef<ExamSecurityViolation[]>([]);
  const activeGraceDeadlineRef = useRef<number | null>(null);
  const answersRef = useRef(answers);
  const markedRef = useRef(markedForReview);
  const visitedRef = useRef(visited);
  const currentIdxRef = useRef(currentIdx);
  const secondsLeftRef = useRef(secondsLeft);
  const attemptIdRef = useRef(attemptId);
  const examStartedRef = useRef(examStarted);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  useEffect(() => {
    markedRef.current = markedForReview;
  }, [markedForReview]);
  useEffect(() => {
    visitedRef.current = visited;
  }, [visited]);
  useEffect(() => {
    currentIdxRef.current = currentIdx;
  }, [currentIdx]);
  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);
  useEffect(() => {
    attemptIdRef.current = attemptId;
  }, [attemptId]);
  useEffect(() => {
    examStartedRef.current = examStarted;
  }, [examStarted]);

  const persistAttemptSnapshot = useCallback(
    (overrides?: {
      examStarted?: boolean;
      secondsLeft?: number;
      cheatingAttempts?: number;
      violations?: ExamSecurityViolation[];
      activeGraceDeadlineAtMs?: number | null;
      activeViolationReason?: string | null;
      needsFullscreenRestoreAfterReload?: boolean;
      submitted?: boolean;
    }) => {
      if (overrides?.submitted) {
        clearActiveAttemptState(studentId, testPaper.id);
        return;
      }
      saveActiveAttemptState({
        attemptId: attemptIdRef.current,
        studentId,
        testPaperId: testPaper.id,
        examStarted: overrides?.examStarted ?? examStartedRef.current,
        startedAtMs: startedAtMsRef.current,
        secondsLeft: overrides?.secondsLeft ?? secondsLeftRef.current,
        lastUpdatedAtMs: Date.now(),
        answers: answersRef.current,
        markedForReview: markedRef.current,
        visited: visitedRef.current,
        currentIdx: currentIdxRef.current,
        cheatingAttempts:
          overrides?.cheatingAttempts ?? cheatingAttemptsRef.current,
        violations: overrides?.violations ?? violationsRef.current,
        activeGraceDeadlineAtMs:
          overrides?.activeGraceDeadlineAtMs !== undefined
            ? overrides.activeGraceDeadlineAtMs
            : activeGraceDeadlineRef.current,
        activeViolationReason:
          overrides?.activeViolationReason !== undefined
            ? overrides.activeViolationReason
            : activeViolationReason || null,
        needsFullscreenRestoreAfterReload: Boolean(
          overrides?.needsFullscreenRestoreAfterReload
        ),
        submitted: false,
      });
    },
    [studentId, testPaper.id, activeViolationReason]
  );

  useEffect(() => {
    setFullscreenSupported(supportsBrowserFullscreen());
    installDisplayCaptureTracker();
    const captureCheck = detectActiveScreenCapture();
    setScreenCaptureBlocked(captureCheck.detected);

    const syncFullscreen = () => {
      setIsFullscreen(isDocumentInFullscreen());
    };
    syncFullscreen();
    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("webkitfullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("webkitfullscreenchange", syncFullscreen);
    };
  }, []);

  const exitFullscreenIfActive = useCallback(() => {
    if (isDocumentInFullscreen()) {
      intentionalFullscreenTransitionRef.current = true;
      void exitBrowserFullscreen().finally(() => {
        window.setTimeout(() => {
          intentionalFullscreenTransitionRef.current = false;
        }, 300);
      });
    }
  }, []);

  const handleFinalSubmit = useCallback(
    async (securityOverride?: {
      autoSubmittedBySecurity: boolean;
      cheatingAttempts: number;
      finalViolationReason: string;
      violations: ExamSecurityViolation[];
      answersSnapshot?: Record<string, number | null>;
      secondsLeftSnapshot?: number;
    }) => {
      if (submittedResult || submissionInFlightRef.current) return;
      submissionInFlightRef.current = true;
      setShowSubmitConfirm(false);
      setSubmitting(true);
      if (blurTimerRef.current) {
        window.clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }

      const finalAnswers = securityOverride?.answersSnapshot ?? answersRef.current;
      const remaining =
        securityOverride?.secondsLeftSnapshot ?? secondsLeftRef.current;
      const finalCheatingCount =
        securityOverride?.cheatingAttempts ?? cheatingAttemptsRef.current;
      const finalViolations =
        securityOverride?.violations ?? violationsRef.current;
      const isCheatingDetected = Boolean(
        securityOverride?.autoSubmittedBySecurity ||
          finalCheatingCount >= MAX_CHEATING_ATTEMPTS
      );
      const finalReason =
        securityOverride?.finalViolationReason ||
        finalViolations.at(-1)?.reason ||
        "";

      try {
        const elapsed = Math.max(1, totalSeconds - remaining);
        const res = await submitTestAttempt({
          testPaperId: testPaper.id,
          answers: finalAnswers,
          timeTakenSeconds: elapsed,
          attemptId: attemptIdRef.current,
          paperFallback: testPaper,
          publicQuestionsFallback: publicQuestions,
          securityMetadata: {
            securityStatus: isCheatingDetected
              ? "Cheating Detected"
              : "Completed",
            cheatingAttempts: finalCheatingCount,
            finalViolationReason: finalReason,
            autoSubmittedBySecurity: isCheatingDetected,
            violations: finalViolations,
          },
        });
        if (res) {
          clearActiveAttemptState(studentId, testPaper.id);
          activeGraceDeadlineRef.current = null;
          setActiveGraceDeadlineAtMs(null);
          setActiveViolationReason("");
          setSubmittedResult(res);
          exitFullscreenIfActive();
        } else {
          submissionInFlightRef.current = false;
        }
      } catch {
        submissionInFlightRef.current = false;
      } finally {
        setSubmitting(false);
      }
    },
    [
      submittedResult,
      totalSeconds,
      submitTestAttempt,
      testPaper,
      publicQuestions,
      studentId,
      exitFullscreenIfActive,
    ]
  );

  // Restore any active in-progress attempt on mount / page refresh (prevents counter/grace reset)
  useEffect(() => {
    if (securityHydrated || publicQuestions.length === 0) return;

    const saved = loadActiveAttemptState(studentId, testPaper.id);
    if (!saved || !saved.examStarted || saved.submitted) {
      setSecurityHydrated(true);
      return;
    }

    const elapsedWhileAway = Math.max(
      0,
      Math.floor((Date.now() - saved.lastUpdatedAtMs) / 1000)
    );
    const adjustedLeft = Math.max(0, saved.secondsLeft - elapsedWhileAway);

    attemptIdRef.current = saved.attemptId;
    setAttemptId(saved.attemptId);
    startedAtMsRef.current = saved.startedAtMs;

    setAnswers(saved.answers || {});
    answersRef.current = saved.answers || {};
    setMarkedForReview(saved.markedForReview || {});
    markedRef.current = saved.markedForReview || {};
    setVisited(
      saved.visited && Object.keys(saved.visited).length > 0
        ? saved.visited
        : publicQuestions[0]
          ? { [publicQuestions[0].id]: true }
          : {}
    );
    setCurrentIdx(
      Math.min(Math.max(0, saved.currentIdx || 0), publicQuestions.length - 1)
    );
    setSecondsLeft(adjustedLeft);
    secondsLeftRef.current = adjustedLeft;

    let restoredViolations = Array.isArray(saved.violations)
      ? [...saved.violations]
      : [];
    let restoredAttempts = Math.max(0, saved.cheatingAttempts || 0);

    if (saved.tamperDetected) {
      restoredAttempts = Math.max(restoredAttempts, 1);
      restoredViolations = [
        ...restoredViolations,
        {
          violationNumber: restoredAttempts,
          reason: "Attempt security integrity check mismatch detected",
          timestamp: new Date().toISOString(),
          returnedWithinGrace: false,
          autoSubmitted: restoredAttempts >= MAX_CHEATING_ATTEMPTS,
        },
      ];
    }

    cheatingAttemptsRef.current = restoredAttempts;
    setCheatingAttempts(restoredAttempts);
    violationsRef.current = restoredViolations;
    setViolations(restoredViolations);

    setExamStarted(true);
    examStartedRef.current = true;
    setSecurityHydrated(true);

    // 1. Third violation or expired timer while away -> immediate auto-submit
    if (restoredAttempts >= MAX_CHEATING_ATTEMPTS) {
      void handleFinalSubmit({
        autoSubmittedBySecurity: true,
        cheatingAttempts: restoredAttempts,
        finalViolationReason:
          restoredViolations.at(-1)?.reason ||
          "Maximum cheating violations (3/3) reached",
        violations: restoredViolations,
        answersSnapshot: saved.answers || {},
        secondsLeftSnapshot: adjustedLeft,
      });
      return;
    }

    if (saved.activeGraceDeadlineAtMs !== null) {
      if (Date.now() >= saved.activeGraceDeadlineAtMs) {
        const finalized = restoredViolations.map((v, i) =>
          i === restoredViolations.length - 1 ? { ...v, autoSubmitted: true } : v
        );
        violationsRef.current = finalized;
        setViolations(finalized);
        void handleFinalSubmit({
          autoSubmittedBySecurity: true,
          cheatingAttempts: restoredAttempts,
          finalViolationReason:
            saved.activeViolationReason ||
            "Failed to return within 10-second grace period",
          violations: finalized,
          answersSnapshot: saved.answers || {},
          secondsLeftSnapshot: adjustedLeft,
        });
        return;
      }

      const remSec = Math.max(
        1,
        Math.ceil((saved.activeGraceDeadlineAtMs - Date.now()) / 1000)
      );
      activeGraceDeadlineRef.current = saved.activeGraceDeadlineAtMs;
      setActiveGraceDeadlineAtMs(saved.activeGraceDeadlineAtMs);
      setGraceSecondsLeft(remSec);
      setActiveViolationReason(
        saved.activeViolationReason || "Security state interrupted"
      );
      return;
    }

    if (adjustedLeft === 0) {
      void handleFinalSubmit({
        autoSubmittedBySecurity: false,
        cheatingAttempts: restoredAttempts,
        finalViolationReason: "",
        violations: restoredViolations,
        answersSnapshot: saved.answers || {},
        secondsLeftSnapshot: 0,
      });
      return;
    }

    // Browser reload exits fullscreen; require restoring fullscreen before continuing
    if (supportsBrowserFullscreen() && !isDocumentInFullscreen()) {
      const nextCount = restoredAttempts + 1;
      const reason = "Page reloaded / exited fullscreen mode";
      const isThird = nextCount >= MAX_CHEATING_ATTEMPTS;
      const newViolation: ExamSecurityViolation = {
        violationNumber: nextCount,
        reason,
        timestamp: new Date().toISOString(),
        returnedWithinGrace: false,
        autoSubmitted: isThird,
      };
      const updatedViolations = [...restoredViolations, newViolation];
      cheatingAttemptsRef.current = nextCount;
      setCheatingAttempts(nextCount);
      violationsRef.current = updatedViolations;
      setViolations(updatedViolations);

      if (isThird) {
        void handleFinalSubmit({
          autoSubmittedBySecurity: true,
          cheatingAttempts: nextCount,
          finalViolationReason: reason,
          violations: updatedViolations,
          answersSnapshot: saved.answers || {},
          secondsLeftSnapshot: adjustedLeft,
        });
      } else {
        const deadline = Date.now() + VIOLATION_GRACE_SECONDS * 1000;
        activeGraceDeadlineRef.current = deadline;
        setActiveGraceDeadlineAtMs(deadline);
        setGraceSecondsLeft(VIOLATION_GRACE_SECONDS);
        setActiveViolationReason(reason);
        saveActiveAttemptState({
          attemptId: saved.attemptId,
          studentId,
          testPaperId: testPaper.id,
          examStarted: true,
          startedAtMs: saved.startedAtMs,
          secondsLeft: adjustedLeft,
          lastUpdatedAtMs: Date.now(),
          answers: saved.answers || {},
          markedForReview: saved.markedForReview || {},
          visited: saved.visited || {},
          currentIdx: saved.currentIdx || 0,
          cheatingAttempts: nextCount,
          violations: updatedViolations,
          activeGraceDeadlineAtMs: deadline,
          activeViolationReason: reason,
          needsFullscreenRestoreAfterReload: true,
          submitted: false,
        });
      }
    }
  }, [
    securityHydrated,
    publicQuestions,
    studentId,
    testPaper.id,
    handleFinalSubmit,
  ]);

  const recordViolation = useCallback(
    (reason: string) => {
      if (
        !examStartedRef.current ||
        submittedResult ||
        submissionInFlightRef.current
      ) {
        return;
      }

      const now = Date.now();
      // Coalesce simultaneous triggers or ignore duplicate triggers while grace modal is already open
      if (
        activeGraceDeadlineRef.current !== null ||
        now - lastViolationEventMsRef.current < 800
      ) {
        return;
      }
      lastViolationEventMsRef.current = now;

      const nextCount = cheatingAttemptsRef.current + 1;
      const isThirdStrike = nextCount >= MAX_CHEATING_ATTEMPTS;

      const newViolation: ExamSecurityViolation = {
        violationNumber: nextCount,
        reason,
        timestamp: new Date().toISOString(),
        returnedWithinGrace: false,
        autoSubmitted: isThirdStrike,
      };
      const updatedViolations = [...violationsRef.current, newViolation];

      cheatingAttemptsRef.current = nextCount;
      setCheatingAttempts(nextCount);
      violationsRef.current = updatedViolations;
      setViolations(updatedViolations);
      setRestoreError("");

      if (isThirdStrike) {
        activeGraceDeadlineRef.current = null;
        setActiveGraceDeadlineAtMs(null);
        setActiveViolationReason(reason);
        persistAttemptSnapshot({
          cheatingAttempts: nextCount,
          violations: updatedViolations,
          activeGraceDeadlineAtMs: null,
          activeViolationReason: reason,
        });
        void handleFinalSubmit({
          autoSubmittedBySecurity: true,
          cheatingAttempts: nextCount,
          finalViolationReason: reason,
          violations: updatedViolations,
        });
        return;
      }

      const deadline = now + VIOLATION_GRACE_SECONDS * 1000;
      activeGraceDeadlineRef.current = deadline;
      setActiveGraceDeadlineAtMs(deadline);
      setGraceSecondsLeft(VIOLATION_GRACE_SECONDS);
      setActiveViolationReason(reason);
      persistAttemptSnapshot({
        cheatingAttempts: nextCount,
        violations: updatedViolations,
        activeGraceDeadlineAtMs: deadline,
        activeViolationReason: reason,
      });
    },
    [submittedResult, persistAttemptSnapshot, handleFinalSubmit]
  );

  // Centralized Exam Security Event Listeners
  useEffect(() => {
    if (!examStarted || submittedResult) return;

    const handleFullscreenChange = () => {
      if (
        !intentionalFullscreenTransitionRef.current &&
        supportsBrowserFullscreen() &&
        !isDocumentInFullscreen()
      ) {
        recordViolation("Exited fullscreen mode");
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        if (blurTimerRef.current) {
          window.clearTimeout(blurTimerRef.current);
          blurTimerRef.current = null;
        }
        recordViolation("Switched browser tab or minimized window");
      }
    };

    const handleWindowBlur = () => {
      if (showSubmitConfirm || intentionalFullscreenTransitionRef.current) {
        return;
      }
      if (blurTimerRef.current) {
        window.clearTimeout(blurTimerRef.current);
      }
      // Debounce transient focus hiccups (scrollbars / fullscreen transitions) to prevent false positives
      blurTimerRef.current = window.setTimeout(() => {
        if (
          !document.hasFocus() &&
          !intentionalFullscreenTransitionRef.current &&
          examStartedRef.current
        ) {
          recordViolation("Window lost focus / switched application");
        }
      }, 350);
    };

    const handleWindowFocus = () => {
      if (blurTimerRef.current) {
        window.clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
    };

    const handlePageHide = () => {
      persistAttemptSnapshot();
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      persistAttemptSnapshot();
      if (!submissionInFlightRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    // Guard browser / Android PWA Back button during an active exam
    try {
      window.history.pushState(
        { decExamGuard: attemptIdRef.current },
        "",
        window.location.href
      );
    } catch {}

    const handlePopState = () => {
      if (!examStartedRef.current || submissionInFlightRef.current) return;
      try {
        window.history.pushState(
          { decExamGuard: attemptIdRef.current },
          "",
          window.location.href
        );
      } catch {}
      recordViolation("Attempted back navigation during active test");
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);

    const capturePoll = window.setInterval(() => {
      const cap = detectActiveScreenCapture();
      if (cap.detected) {
        recordViolation(
          cap.reason || "Screen sharing detected during active exam"
        );
      }
    }, 3000);

    return () => {
      if (blurTimerRef.current) {
        window.clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
      window.clearInterval(capturePoll);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [
    examStarted,
    submittedResult,
    showSubmitConfirm,
    recordViolation,
    persistAttemptSnapshot,
  ]);

  // 10-second wall-clock violation grace timer (resilient to background tab throttling)
  useEffect(() => {
    if (!examStarted || submittedResult || activeGraceDeadlineAtMs === null) {
      return;
    }

    const tick = () => {
      const remainingMs = activeGraceDeadlineAtMs - Date.now();
      if (remainingMs <= 0) {
        const finalized = violationsRef.current.map((v, idx) =>
          idx === violationsRef.current.length - 1
            ? { ...v, returnedWithinGrace: false, autoSubmitted: true }
            : v
        );
        violationsRef.current = finalized;
        setViolations(finalized);
        activeGraceDeadlineRef.current = null;
        setActiveGraceDeadlineAtMs(null);
        setGraceSecondsLeft(0);
        void handleFinalSubmit({
          autoSubmittedBySecurity: true,
          cheatingAttempts: cheatingAttemptsRef.current,
          finalViolationReason:
            activeViolationReason ||
            "Failed to restore secure exam state within 10 seconds",
          violations: finalized,
        });
        return;
      }
      setGraceSecondsLeft(Math.max(1, Math.ceil(remainingMs / 1000)));
    };

    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [
    examStarted,
    submittedResult,
    activeGraceDeadlineAtMs,
    activeViolationReason,
    handleFinalSubmit,
  ]);

  // Persist active answers & timer progress cleanly on changes
  useEffect(() => {
    if (!examStarted || submittedResult) return;
    persistAttemptSnapshot();
  }, [
    examStarted,
    submittedResult,
    answers,
    markedForReview,
    currentIdx,
    persistAttemptSnapshot,
  ]);

  const handleStartTest = async () => {
    if (starting) return;
    setFullscreenBlockedMessage("");

    const captureCheck = detectActiveScreenCapture();
    if (captureCheck.detected) {
      setScreenCaptureBlocked(true);
      return;
    }
    setScreenCaptureBlocked(false);

    setStarting(true);
    try {
      const fsSupported = supportsBrowserFullscreen();
      if (fsSupported && !isDocumentInFullscreen()) {
        intentionalFullscreenTransitionRef.current = true;
        const entered = await requestBrowserFullscreen();
        window.setTimeout(() => {
          intentionalFullscreenTransitionRef.current = false;
        }, 300);
        if (!entered) {
          setFullscreenBlockedMessage(
            "Fullscreen mode is required to begin the exam. Please allow fullscreen in your browser and click Start Test again."
          );
          return;
        }
      }

      const freshId = createAttemptId(testPaper.id);
      attemptIdRef.current = freshId;
      setAttemptId(freshId);
      startedAtMsRef.current = Date.now();
      submissionInFlightRef.current = false;
      cheatingAttemptsRef.current = 0;
      setCheatingAttempts(0);
      violationsRef.current = [];
      setViolations([]);
      activeGraceDeadlineRef.current = null;
      setActiveGraceDeadlineAtMs(null);
      setActiveViolationReason("");
      setSecondsLeft(totalSeconds);
      secondsLeftRef.current = totalSeconds;
      setExamStarted(true);
      examStartedRef.current = true;

      saveActiveAttemptState({
        attemptId: freshId,
        studentId,
        testPaperId: testPaper.id,
        examStarted: true,
        startedAtMs: startedAtMsRef.current,
        secondsLeft: totalSeconds,
        lastUpdatedAtMs: Date.now(),
        answers: answersRef.current,
        markedForReview: markedRef.current,
        visited: visitedRef.current,
        currentIdx: currentIdxRef.current,
        cheatingAttempts: 0,
        violations: [],
        activeGraceDeadlineAtMs: null,
        activeViolationReason: null,
        needsFullscreenRestoreAfterReload: false,
        submitted: false,
      });
    } finally {
      setStarting(false);
    }
  };

  const handleRestoreAndResume = async () => {
    setRestoreError("");
    const cap = detectActiveScreenCapture();
    if (cap.detected) {
      setRestoreError(
        "Screen recording or screen sharing detected. Please stop it before resuming."
      );
      return;
    }

    if (supportsBrowserFullscreen() && !isDocumentInFullscreen()) {
      intentionalFullscreenTransitionRef.current = true;
      const entered = await requestBrowserFullscreen();
      window.setTimeout(() => {
        intentionalFullscreenTransitionRef.current = false;
      }, 300);
      if (!entered || !isDocumentInFullscreen()) {
        setRestoreError(
          "Fullscreen could not be restored automatically. Please click the button again and allow fullscreen."
        );
        return;
      }
    }

    if (document.visibilityState !== "visible") {
      setRestoreError("Please return to the active test tab first.");
      return;
    }

    // Required secure state verified -> cancel grace countdown & mark recovered
    const updatedViolations = violationsRef.current.map((v, idx) =>
      idx === violationsRef.current.length - 1
        ? { ...v, returnedWithinGrace: true }
        : v
    );
    violationsRef.current = updatedViolations;
    setViolations(updatedViolations);
    activeGraceDeadlineRef.current = null;
    setActiveGraceDeadlineAtMs(null);
    setActiveViolationReason("");
    setRestoreError("");

    persistAttemptSnapshot({
      violations: updatedViolations,
      activeGraceDeadlineAtMs: null,
      activeViolationReason: null,
      needsFullscreenRestoreAfterReload: false,
    });
  };

  const handleRecheckCapture = () => {
    const cap = detectActiveScreenCapture();
    setScreenCaptureBlocked(cap.detected);
  };

  // Countdown timer (only ticks once exam has started & not paused by grace lock)
  useEffect(() => {
    if (!examStarted || submittedResult || publicQuestions.length === 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [examStarted, submittedResult, publicQuestions.length]);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (
      examStarted &&
      secondsLeft === 0 &&
      !submittedResult &&
      publicQuestions.length > 0
    ) {
      void handleFinalSubmit();
    }
  }, [
    examStarted,
    secondsLeft,
    submittedResult,
    publicQuestions.length,
    handleFinalSubmit,
  ]);

  const currentQuestion = publicQuestions[currentIdx];

  const goToQuestion = (idx: number) => {
    if (idx < 0 || idx >= publicQuestions.length) return;
    const target = publicQuestions[idx];
    setVisited((prev) => ({ ...prev, [target.id]: true }));
    setCurrentIdx(idx);
    setMobilePaletteOpen(false);
  };

  const jumpToSubject = (subject: string) => {
    const idx = publicQuestions.findIndex((q) => q.subject === subject);
    if (idx >= 0) goToQuestion(idx);
  };

  const isAttemptLocked =
    Boolean(submittedResult) ||
    submissionInFlightRef.current ||
    activeGraceDeadlineAtMs !== null ||
    cheatingAttempts >= MAX_CHEATING_ATTEMPTS;

  const selectOption = (optionIdx: number) => {
    if (!currentQuestion || isAttemptLocked) return;
    setVisited((prev) => ({ ...prev, [currentQuestion.id]: true }));
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));
  };

  const clearResponse = () => {
    if (!currentQuestion || isAttemptLocked) return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const handleMarkForReview = () => {
    if (!currentQuestion || isAttemptLocked) return;
    setMarkedForReview((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
    if (currentIdx < publicQuestions.length - 1) {
      goToQuestion(currentIdx + 1);
    }
  };

  const handleSaveAndNext = () => {
    if (currentIdx < publicQuestions.length - 1) {
      goToQuestion(currentIdx + 1);
    }
  };

  const getQuestionStatus = useCallback(
    (qid: string): QuestionPaletteStatus => {
      const isAnswered = answers[qid] !== undefined && answers[qid] !== null;
      const isMarked = Boolean(markedForReview[qid]);
      const isVisited = Boolean(visited[qid]);

      if (isAnswered && isMarked) return "answered_marked";
      if (isMarked) return "marked";
      if (isAnswered) return "answered";
      if (isVisited) return "not_answered";
      return "not_visited";
    },
    [answers, markedForReview, visited]
  );

  const summaryCounts = useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let marked = 0;
    let notVisited = 0;

    for (const q of publicQuestions) {
      const st = getQuestionStatus(q.id);
      if (st === "answered") answered += 1;
      else if (st === "not_answered") notAnswered += 1;
      else if (st === "marked" || st === "answered_marked") marked += 1;
      else notVisited += 1;
    }

    return {
      answered,
      notAnswered,
      marked,
      notVisited,
      totalAnswered: publicQuestions.filter(
        (q) => answers[q.id] !== undefined && answers[q.id] !== null
      ).length,
    };
  }, [publicQuestions, getQuestionStatus, answers]);

  const handleRetry = () => {
    clearActiveAttemptState(studentId, testPaper.id);
    const nextAttemptId = createAttemptId(testPaper.id);
    attemptIdRef.current = nextAttemptId;
    setAttemptId(nextAttemptId);
    submissionInFlightRef.current = false;
    cheatingAttemptsRef.current = 0;
    setCheatingAttempts(0);
    violationsRef.current = [];
    setViolations([]);
    activeGraceDeadlineRef.current = null;
    setActiveGraceDeadlineAtMs(null);
    setActiveViolationReason("");
    setRestoreError("");
    setExamStarted(false);
    examStartedRef.current = false;
    setAnswers({});
    answersRef.current = {};
    setMarkedForReview({});
    markedRef.current = {};
    setVisited(publicQuestions[0] ? { [publicQuestions[0].id]: true } : {});
    setCurrentIdx(0);
    setSecondsLeft(totalSeconds);
    secondsLeftRef.current = totalSeconds;
    setSubmittedResult(null);
    setReviewFilter("all");
  };

  // POST-SUBMISSION RESULT & SOLUTIONS FULL-SCREEN VIEW
  if (submittedResult) {
    const isCheatingResult =
      submittedResult.securityStatus === "Cheating Detected";
    const resultViolations = submittedResult.violations ?? [];
    const filteredEvaluations = submittedResult.evaluations.filter((ev) => {
      if (reviewFilter === "correct") return ev.isCorrect;
      if (reviewFilter === "incorrect") return !ev.isUnanswered && !ev.isCorrect;
      if (reviewFilter === "unanswered") return ev.isUnanswered;
      return true;
    });

    return (
      <div className="min-h-screen bg-[#F4F7FB] flex flex-col">
        {/* Top Result Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={backToTestsHref}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1C39] hover:text-[#0D5EF4] bg-[#F3F6FA] px-3.5 py-2 rounded-full shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Test Papers</span>
            </Link>
            <h1 className="text-sm sm:text-base font-bold text-[#0B1C39] truncate">
              Result: {submittedResult.testTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#EFF7FF] hover:bg-blue-100 text-[#0D5EF4] text-xs font-bold px-4 py-2 rounded-full"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              onClick={handleRetry}
              data-testid="exam-reattempt-btn"
              className="inline-flex items-center gap-1.5 bg-[#0D5EF4] hover:bg-[#0A4BD0] text-white text-xs font-bold px-4 py-2 rounded-full"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reattempt</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* Summary Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                {isCheatingResult ? (
                  <span
                    data-testid="exam-cheating-detected-banner"
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-100 text-rose-700 border border-rose-200"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>CHEATING DETECTED — Auto-Submitted</span>
                  </span>
                ) : (
                  <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
                    Test Submitted &amp; Evaluated
                  </span>
                )}
                <h2 className="mt-2 text-2xl font-bold text-[#0B1C39]">
                  {submittedResult.testTitle}
                </h2>
              </div>
              <Link
                href="/student/results"
                className="text-xs sm:text-sm font-bold text-[#0D5EF4] hover:underline"
              >
                View All Attempts in Student Results →
              </Link>
            </div>

            {isCheatingResult && (
              <div
                role="alert"
                data-testid="exam-security-summary"
                className="mt-5 rounded-2xl bg-rose-50 border border-rose-200 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-extrabold text-rose-800">
                    Cheating Attempts:{" "}
                    {submittedResult.cheatingAttempts ?? MAX_CHEATING_ATTEMPTS}/
                    {MAX_CHEATING_ATTEMPTS}
                  </div>
                  <div className="text-xs font-semibold text-rose-700">
                    Final Violation:{" "}
                    {submittedResult.finalViolationReason ||
                      "Security policy breached"}
                  </div>
                </div>
                {resultViolations.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    {resultViolations.map((v) => (
                      <div
                        key={v.violationNumber}
                        className="rounded-xl bg-white border border-rose-200/80 p-2.5 text-[#0B1C39]"
                      >
                        <div className="font-bold text-rose-700">
                          Violation #{v.violationNumber}
                        </div>
                        <div className="text-[11px] font-medium mt-0.5">
                          {v.reason}
                        </div>
                        <div className="text-[10px] text-[#5C6B7F] mt-1">
                          {v.autoSubmitted
                            ? "Auto-submitted"
                            : v.returnedWithinGrace
                              ? "Returned within 10s"
                              : "Grace expired"}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              <div className="rounded-2xl bg-[#EFF7FF] p-4 text-center">
                <Award className="w-5 h-5 text-[#0D5EF4] mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-[#0B1C39]">
                  {submittedResult.score} / {submittedResult.maxMarks}
                </div>
                <div className="text-xs font-semibold text-[#5C6B7F]">
                  Score
                </div>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-4 text-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-emerald-800">
                  {submittedResult.correctCount}
                </div>
                <div className="text-xs font-semibold text-emerald-700">
                  Correct
                </div>
              </div>
              <div className="rounded-2xl bg-rose-50 p-4 text-center">
                <XCircle className="w-5 h-5 text-rose-600 mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-rose-800">
                  {submittedResult.incorrectCount}
                </div>
                <div className="text-xs font-semibold text-rose-700">
                  Incorrect
                </div>
              </div>
              <div className="rounded-2xl bg-slate-100 p-4 text-center">
                <AlertTriangle className="w-5 h-5 text-slate-500 mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-[#0B1C39]">
                  {submittedResult.unansweredCount}
                </div>
                <div className="text-xs font-semibold text-[#5C6B7F]">
                  Unanswered
                </div>
              </div>
              <div className="rounded-2xl bg-indigo-50 p-4 text-center">
                <div className="text-2xl font-extrabold text-indigo-800 mt-1">
                  {submittedResult.accuracyPercentage}%
                </div>
                <div className="text-xs font-semibold text-indigo-700 mt-1">
                  Accuracy
                </div>
              </div>
              <div className="rounded-2xl bg-amber-50 p-4 text-center">
                <Clock className="w-5 h-5 text-amber-600 mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-amber-900">
                  {formatClock(submittedResult.timeTakenSeconds)}
                </div>
                <div className="text-xs font-semibold text-amber-800">
                  Time Taken
                </div>
              </div>
            </div>
          </div>

          {/* Question-wise Solutions */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-[#0B1C39]">
                Answer Key &amp; Solutions ({filteredEvaluations.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "correct", label: "Correct" },
                    { id: "incorrect", label: "Incorrect" },
                    { id: "unanswered", label: "Unanswered" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setReviewFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                      reviewFilter === f.id
                        ? "bg-[#0D5EF4] text-white"
                        : "bg-[#F3F6FA] text-[#5C6B7F] hover:text-[#0B1C39]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredEvaluations.map((ev, index) => (
                <div
                  key={ev.questionId}
                  className="rounded-2xl border border-slate-200 p-5 space-y-3 bg-[#FAFCFF]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0D5EF4]">
                      Question {index + 1} • {ev.subject}
                    </span>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        ev.isUnanswered
                          ? "bg-slate-200 text-slate-700"
                          : ev.isCorrect
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {ev.isUnanswered
                        ? "Unanswered (0)"
                        : ev.isCorrect
                          ? `Correct (+${ev.marksAwarded})`
                          : `Incorrect (${ev.marksAwarded})`}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-semibold text-[#0B1C39] whitespace-pre-line">
                    <MathText text={ev.questionText} />
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                    {ev.options.map((opt, optIdx) => {
                      const isCorrectOpt = optIdx === ev.correctIndex;
                      const isSelectedWrong =
                        ev.selectedIndex === optIdx && !ev.isCorrect;

                      return (
                        <div
                          key={optIdx}
                          className={`px-3.5 py-2.5 rounded-xl border font-medium flex items-start gap-2 min-w-0 ${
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
                          <MathText text={opt} className="min-w-0 flex-1 whitespace-pre-line" />
                        </div>
                      );
                    })}
                  </div>

                  {ev.explanation && (
                    <div className="rounded-xl bg-[#EFF7FF] border border-[#CFE3FF] p-3.5 text-xs sm:text-sm text-[#0B1C39] whitespace-pre-line">
                      <strong className="text-[#0D5EF4]">Solution: </strong>
                      <MathText text={ev.explanation} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center max-w-md w-full shadow-sm space-y-4">
          <p className="text-base font-bold text-[#0B1C39]">
            No questions are attached to this test paper yet.
          </p>
          <Link
            href={backToTestsHref}
            className="inline-flex items-center gap-2 bg-[#0D5EF4] text-white text-xs font-bold px-5 py-2.5 rounded-full"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Test Papers</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!securityHydrated) {
    return (
      <div className="min-h-dvh bg-[#020C1E] text-white flex items-center justify-center p-6">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin text-[#0D5EF4]" />
          <span>Initializing Exam Security...</span>
        </div>
      </div>
    );
  }

  if (!examStarted) {
    return (
      <ExamSecurityStartScreen
        testPaper={testPaper}
        totalQuestions={publicQuestions.length}
        backHref={backToTestsHref}
        screenCaptureBlocked={screenCaptureBlocked}
        fullscreenBlockedMessage={fullscreenBlockedMessage}
        fullscreenSupported={fullscreenSupported}
        starting={starting}
        onStartTest={() => void handleStartTest()}
        onRecheckCapture={handleRecheckCapture}
      />
    );
  }

  // FULL-SCREEN DISTRACTION-FREE CBT EXAM INTERFACE
  const paletteSidebarContent = (
    <>
      <div className="p-4 border-b border-slate-100 space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0B1C39]">
            Question Palette
          </h3>
          <button
            type="button"
            onClick={() => setMobilePaletteOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
          <div className="rounded-xl bg-emerald-50 text-emerald-800 px-3 py-2 flex justify-between">
            <span>Answered</span>
            <span>{summaryCounts.answered}</span>
          </div>
          <div className="rounded-xl bg-rose-50 text-rose-700 px-3 py-2 flex justify-between">
            <span>Not Answered</span>
            <span>{summaryCounts.notAnswered}</span>
          </div>
          <div className="rounded-xl bg-purple-50 text-purple-800 px-3 py-2 flex justify-between">
            <span>Marked</span>
            <span>{summaryCounts.marked}</span>
          </div>
          <div className="rounded-xl bg-slate-100 text-slate-700 px-3 py-2 flex justify-between">
            <span>Not Visited</span>
            <span>{summaryCounts.notVisited}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto clean-scrollbar p-4">
        <div className="grid grid-cols-5 gap-2.5">
          {publicQuestions.map((q, idx) => {
            const status = getQuestionStatus(q.id);
            const isCurrent = idx === currentIdx;
            const statusStyles: Record<QuestionPaletteStatus, string> = {
              not_visited: "bg-slate-100 text-slate-600 border-slate-200",
              not_answered: "bg-rose-50 text-rose-700 border-rose-300",
              answered: "bg-emerald-500 text-white border-emerald-600",
              marked: "bg-purple-600 text-white border-purple-700",
              answered_marked:
                "bg-purple-600 text-white border-emerald-400 ring-2 ring-emerald-400",
            };

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goToQuestion(idx)}
                className={`relative h-10 rounded-xl border text-xs font-bold flex items-center justify-center transition-all ${
                  statusStyles[status]
                } ${isCurrent ? "ring-2 ring-[#0D5EF4] ring-offset-2" : ""}`}
              >
                {idx + 1}
                {status === "answered_marked" && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border border-white" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 border-t border-slate-100 bg-[#FAFCFF] shrink-0 grid grid-cols-2 gap-2 text-[11px] text-[#5C6B7F]">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-emerald-500 shrink-0" />
          <span>Answered</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-rose-50 border border-rose-300 shrink-0" />
          <span>Not Answered</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-purple-600 shrink-0" />
          <span>Marked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-slate-100 border border-slate-300 shrink-0" />
          <span>Not Visited</span>
        </div>
      </div>
    </>
  );

  return (
    <div
      data-testid="exam-active-workspace"
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-50 h-screen w-screen flex flex-col bg-[#F4F8FF] overflow-hidden select-none"
    >
      {/* Top Fullscreen Exam Bar */}
      <header className="h-16 shrink-0 dec-portal-header bg-[#031229] text-white px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-9 h-9 rounded-lg bg-white overflow-hidden shrink-0 hidden sm:block">
            <Image
              src="/DEC-logo.png"
              alt="DualEdge Careers"
              fill
              sizes="36px"
              className="object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA] truncate">
              {testPaper.examCategory}
            </div>
            <h1 className="text-sm sm:text-base font-bold truncate">
              {testPaper.title}
            </h1>
          </div>
        </div>

        {/* Security Status Indicators (Desktop & Tablet) */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <span
            data-testid="exam-cheating-counter"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold border ${
              cheatingAttempts === 0
                ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
                : cheatingAttempts === 1
                  ? "bg-amber-500/20 border-amber-400/45 text-amber-200"
                  : "bg-rose-500/25 border-rose-400/60 text-rose-100"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>
              Cheating Attempts: {cheatingAttempts}/{MAX_CHEATING_ATTEMPTS}
            </span>
          </span>

          <span
            data-testid="exam-fullscreen-status"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
              !fullscreenSupported
                ? "bg-sky-500/15 border-sky-400/35 text-sky-200"
                : isFullscreen
                  ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
                  : "bg-rose-500/25 border-rose-400/60 text-rose-100"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {!fullscreenSupported
                ? "Focus Guard Active"
                : isFullscreen
                  ? "Fullscreen Secure"
                  : "Fullscreen Exited"}
            </span>
          </span>
        </div>

        {/* Subject Quick Jump Tabs (Desktop) */}
        {subjects.length > 1 && (
          <div className="hidden 2xl:flex items-center gap-1.5 bg-white/10 p-1 rounded-full">
            {subjects.map((sub) => {
              const active = currentQuestion.subject === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => jumpToSubject(sub)}
                  className={`px-3.5 py-1 rounded-full text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#0D5EF4] text-white"
                      : "text-slate-200 hover:bg-white/10"
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        )}

        {/* Timer + Restore Fullscreen + Palette + Submit */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            data-testid="exam-timer"
            className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-full font-mono text-xs sm:text-sm font-bold tabular-nums ${
              secondsLeft <= 120
                ? "bg-rose-500 text-white animate-pulse"
                : secondsLeft <= 300
                  ? "bg-amber-500 text-[#0B1C39]"
                  : "bg-white/15 text-white"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatClock(secondsLeft)}</span>
          </div>

          {fullscreenSupported && !isFullscreen && (
            <button
              type="button"
              onClick={() => void handleRestoreAndResume()}
              title="Restore Fullscreen"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-rose-500/25 border border-rose-400/50 text-rose-100 text-xs font-bold transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobilePaletteOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-2 rounded-full"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>
              {currentIdx + 1}/{publicQuestions.length}
            </span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => setShowSubmitConfirm(true)}
            data-testid="exam-submit-trigger"
            className="bg-[#0D5EF4] hover:bg-[#0A4BD0] disabled:opacity-60 text-white text-xs sm:text-sm font-bold px-3.5 sm:px-5 py-2 rounded-full shadow transition-colors"
          >
            {submitting ? "Submitting..." : "Submit Test"}
          </button>
        </div>
      </header>

      {/* Mobile Compact Security Status Strip (< md) */}
      <div className="md:hidden shrink-0 bg-[#051A38] text-white px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] border-b border-white/10">
        <span
          className={`font-extrabold ${
            cheatingAttempts === 0
              ? "text-emerald-300"
              : cheatingAttempts === 1
                ? "text-amber-300"
                : "text-rose-300"
          }`}
        >
          Cheating Attempts: {cheatingAttempts}/{MAX_CHEATING_ATTEMPTS}
        </span>
        <span
          className={`font-bold ${
            !fullscreenSupported || isFullscreen
              ? "text-sky-300"
              : "text-rose-300"
          }`}
        >
          {!fullscreenSupported
            ? "Focus Guard Active"
            : isFullscreen
              ? "Fullscreen Secure"
              : "Fullscreen Exited"}
        </span>
      </div>

      {/* Main 2-Pane Split Exam Workspace */}
      <div className="relative flex-1 flex overflow-hidden">
        <ExamWatermarkOverlay
          studentLabel={studentLabel}
          testId={testPaper.id}
          attemptId={attemptId}
        />
        {/* Left/Center Question Pane */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Question Sub-header */}
          <div className="shrink-0 bg-white border-b border-slate-200 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-[#0D5EF4] text-white text-xs font-bold px-3 py-1 rounded-full">
                Question {currentIdx + 1} of {publicQuestions.length}
              </span>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EFF7FF] text-[#0D5EF4]">
                {currentQuestion.subject} • {currentQuestion.topic}
              </span>
            </div>
            <span className="text-xs font-bold text-[#5C6B7F]">
              Marking: +{currentQuestion.marks} / -{currentQuestion.negativeMarks}
            </span>
          </div>

          {/* Independently Scrollable Question & Options Canvas */}
          <div className="flex-1 overflow-y-auto clean-scrollbar p-5 sm:p-8">
            <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="space-y-4">
                <p className="text-base sm:text-lg font-semibold text-[#0B1C39] leading-relaxed whitespace-pre-line">
                  <MathText text={currentQuestion.questionText} />
                </p>
                {currentQuestion.questionImage && (
                  <div className="rounded-xl border border-slate-200 overflow-hidden max-w-md bg-slate-50 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentQuestion.questionImage}
                      alt="Question diagram"
                      className="max-h-60 w-auto mx-auto rounded"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {currentQuestion.options.map((opt, idx) => {
                  const selected = answers[currentQuestion.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => selectOption(idx)}
                      className={`w-full text-left flex items-center gap-3.5 rounded-xl border px-4 py-3.5 text-sm sm:text-base font-medium transition-all ${
                        selected
                          ? "bg-[#EFF7FF] border-[#0D5EF4] text-[#0B1C39] ring-2 ring-[#0D5EF4]/15"
                          : "bg-[#FAFCFF] border-slate-200 text-[#0B1C39] hover:border-slate-300"
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          selected
                            ? "bg-[#0D5EF4] text-white"
                            : "bg-white border border-slate-300 text-[#5C6B7F]"
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <MathText text={opt} className="min-w-0 flex-1 whitespace-pre-line" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Pinned Bottom Action Bar */}
          <div className="shrink-0 bg-white border-t border-slate-200 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => goToQuestion(currentIdx - 1)}
                disabled={currentIdx === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-45 text-xs font-bold text-[#0B1C39] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={clearResponse}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#5C6B7F] transition-colors"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>

              <button
                type="button"
                onClick={handleMarkForReview}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition-colors ${
                  markedForReview[currentQuestion.id]
                    ? "bg-purple-600 text-white"
                    : "bg-purple-50 hover:bg-purple-100 text-purple-700"
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>
                  {markedForReview[currentQuestion.id]
                    ? "Marked"
                    : "Mark for Review"}
                </span>
              </button>
            </div>

            {currentIdx < publicQuestions.length - 1 ? (
              <button
                type="button"
                onClick={handleSaveAndNext}
                className="inline-flex items-center gap-1.5 bg-[#0D5EF4] hover:bg-[#0A4BD0] text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-full transition-colors"
              >
                <span>Save &amp; Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(true)}
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-full transition-colors"
              >
                <Flag className="w-4 h-4" />
                <span>Review &amp; Submit</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Desktop Question Palette Sidebar (Independent Scroll Pane) */}
        <aside className="hidden lg:flex w-80 xl:w-96 shrink-0 bg-white border-l border-slate-200 flex-col h-full overflow-hidden">
          {paletteSidebarContent}
        </aside>
      </div>

      {/* Mobile Palette Slide-Over Drawer */}
      {mobilePaletteOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#05283B]/60 lg:hidden flex justify-end"
          onClick={() => setMobilePaletteOpen(false)}
        >
          <aside
            className="w-80 max-w-full h-full bg-white flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {paletteSidebarContent}
          </aside>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div
          className="fixed inset-0 z-50 bg-[#05283B]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowSubmitConfirm(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-[#0B1C39]">
                Submit Mock Test?
              </h3>
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-bold">
              <div className="rounded-xl bg-emerald-50 text-emerald-800 p-3">
                <div className="text-lg font-extrabold">
                  {summaryCounts.totalAnswered}
                </div>
                <div>Answered</div>
              </div>
              <div className="rounded-xl bg-rose-50 text-rose-700 p-3">
                <div className="text-lg font-extrabold">
                  {publicQuestions.length - summaryCounts.totalAnswered}
                </div>
                <div>Unanswered</div>
              </div>
              <div className="rounded-xl bg-purple-50 text-purple-800 p-3">
                <div className="text-lg font-extrabold">
                  {summaryCounts.marked}
                </div>
                <div>Marked for Review</div>
              </div>
              <div className="rounded-xl bg-[#EFF7FF] text-[#0D5EF4] p-3">
                <div className="text-lg font-extrabold">
                  {formatClock(secondsLeft)}
                </div>
                <div>Time Remaining</div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#5C6B7F]">
              Once submitted, your answers will be evaluated and detailed
              solutions will be unlocked immediately.
            </p>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0B1C39]"
              >
                Resume Test
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleFinalSubmit()}
                data-testid="exam-confirm-submit-btn"
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{submitting ? "Submitting..." : "Confirm Submit"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ViolationWarningModal
        open={activeGraceDeadlineAtMs !== null}
        attemptsCount={cheatingAttempts}
        maxAttempts={MAX_CHEATING_ATTEMPTS}
        reason={activeViolationReason}
        graceSecondsLeft={graceSecondsLeft}
        restoreError={restoreError}
        fullscreenRequired={fullscreenSupported}
        onRestoreAndResume={() => void handleRestoreAndResume()}
      />
    </div>
  );
}
