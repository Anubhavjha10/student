import type {
  ExamSecurityStatus,
  ExamSecurityViolation,
  TestResult,
} from "@/lib/types/platform";

export const MAX_CHEATING_ATTEMPTS = 3;
export const VIOLATION_GRACE_SECONDS = 10;

const ATTEMPT_STORAGE_PREFIX = "dualedge_exam_attempt_v1";
const RESULT_SECURITY_STORAGE_KEY = "dualedge_exam_results_security_v1";
const SECURITY_SYNC_QUEUE_KEY = "dualedge_exam_security_sync_queue_v1";
const INTEGRITY_SALT = "dec-exam-sec-2026-v1";

export interface ActiveAttemptSecurityState {
  attemptId: string;
  studentId: string;
  testPaperId: string;
  examStarted: boolean;
  startedAtMs: number;
  secondsLeft: number;
  lastUpdatedAtMs: number;
  answers: Record<string, number | null>;
  markedForReview: Record<string, boolean>;
  visited: Record<string, boolean>;
  currentIdx: number;
  cheatingAttempts: number;
  violations: ExamSecurityViolation[];
  activeGraceDeadlineAtMs: number | null;
  activeViolationReason: string | null;
  needsFullscreenRestoreAfterReload: boolean;
  submitted: boolean;
  tamperDetected?: boolean;
  checksum: string;
}

export interface ResultSecurityMetadata {
  resultId: string;
  attemptId: string;
  studentId: string;
  testPaperId: string;
  testTitle: string;
  submittedAt: string;
  securityStatus: ExamSecurityStatus;
  cheatingAttempts: number;
  finalViolationReason: string;
  autoSubmittedBySecurity: boolean;
  violations: ExamSecurityViolation[];
  syncedToBackend: boolean;
}

export interface ScreenCaptureCheckResult {
  detected: boolean;
  reason?: string;
}

/**
 * Computes a deterministic integrity checksum over critical attempt security fields
 * so naive localStorage tampering (e.g. resetting cheatingAttempts) is detected.
 */
function computeAttemptChecksum(
  state: Omit<ActiveAttemptSecurityState, "checksum" | "tamperDetected">
): string {
  const payload = JSON.stringify({
    a: state.attemptId,
    s: state.studentId,
    t: state.testPaperId,
    e: state.examStarted,
    st: state.startedAtMs,
    c: state.cheatingAttempts,
    v: state.violations,
    g: state.activeGraceDeadlineAtMs,
    sub: state.submitted,
    salt: INTEGRITY_SALT,
  });

  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function attemptKey(studentId: string, testPaperId: string): string {
  return `${ATTEMPT_STORAGE_PREFIX}:${studentId || "guest"}:${testPaperId}`;
}

export function createAttemptId(testPaperId: string): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `att-${testPaperId.slice(0, 8)}-${Date.now()}-${rand}`;
}

export function saveActiveAttemptState(
  rawState: Omit<ActiveAttemptSecurityState, "checksum" | "tamperDetected">
): ActiveAttemptSecurityState {
  const checksum = computeAttemptChecksum(rawState);
  const fullState: ActiveAttemptSecurityState = {
    ...rawState,
    checksum,
  };
  if (typeof window === "undefined") return fullState;

  const key = attemptKey(rawState.studentId, rawState.testPaperId);
  const serialized = JSON.stringify(fullState);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    // Ignore quota errors
  }
  try {
    window.sessionStorage.setItem(key, serialized);
  } catch {
    // Ignore quota errors
  }
  return fullState;
}

export function loadActiveAttemptState(
  studentId: string,
  testPaperId: string
): ActiveAttemptSecurityState | null {
  if (typeof window === "undefined") return null;
  const key = attemptKey(studentId, testPaperId);

  const candidates: ActiveAttemptSecurityState[] = [];
  for (const store of [window.sessionStorage, window.localStorage]) {
    try {
      const raw = store.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as ActiveAttemptSecurityState;
      if (parsed && parsed.testPaperId === testPaperId && !parsed.submitted) {
        candidates.push(parsed);
      }
    } catch {
      // Malformed candidate ignored below
    }
  }

  if (candidates.length === 0) return null;

  // Prefer valid checksum; if tampered or mismatched between session & local, pick highest cheatingAttempts
  const validCandidates = candidates.filter((c) => {
    const { checksum, tamperDetected: _td, ...rest } = c;
    return computeAttemptChecksum(rest) === checksum;
  });

  if (validCandidates.length > 0) {
    // Pick the one with higher cheatingAttempts (or more recent update) to prevent rollback
    validCandidates.sort((a, b) => {
      if (b.cheatingAttempts !== a.cheatingAttempts) {
        return b.cheatingAttempts - a.cheatingAttempts;
      }
      return b.lastUpdatedAtMs - a.lastUpdatedAtMs;
    });
    return validCandidates[0];
  }

  // Integrity check failed (possible client-side storage manipulation)
  const fallback = candidates[0];
  return {
    ...fallback,
    tamperDetected: true,
    cheatingAttempts: Math.max(1, fallback.cheatingAttempts || 0),
  };
}

export function clearActiveAttemptState(
  studentId: string,
  testPaperId: string
): void {
  if (typeof window === "undefined") return;
  const key = attemptKey(studentId, testPaperId);
  try {
    window.localStorage.removeItem(key);
  } catch {}
  try {
    window.sessionStorage.removeItem(key);
  } catch {}
}

/**
 * Persists immutable result security metadata keyed by resultId and attemptId
 * so cheating-detected status and violations survive reloads and appear in results views.
 */
export function saveResultSecurityMetadata(meta: ResultSecurityMetadata): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadAllResultSecurityMetadata();
    const filtered = existing.filter(
      (m) => m.resultId !== meta.resultId && m.attemptId !== meta.attemptId
    );
    const updated = [meta, ...filtered].slice(0, 200);
    window.localStorage.setItem(
      RESULT_SECURITY_STORAGE_KEY,
      JSON.stringify(updated)
    );
  } catch {
    // Ignore storage failures
  }
}

export function loadAllResultSecurityMetadata(): ResultSecurityMetadata[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RESULT_SECURITY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ResultSecurityMetadata[]) : [];
  } catch {
    return [];
  }
}

export function mergeSecurityMetadataIntoResult(result: TestResult): TestResult {
  const all = loadAllResultSecurityMetadata();
  const match = all.find(
    (m) =>
      m.resultId === result.id ||
      (m.attemptId && m.attemptId === result.attemptId)
  );
  if (!match) return result;
  return {
    ...result,
    securityStatus: match.securityStatus,
    cheatingAttempts: match.cheatingAttempts,
    finalViolationReason: match.finalViolationReason,
    autoSubmittedBySecurity: match.autoSubmittedBySecurity,
    violations: match.violations,
  };
}

export function enqueuePendingSecuritySync(meta: ResultSecurityMetadata): void {
  if (typeof window === "undefined") return;
  try {
    const queue = loadPendingSecuritySyncQueue();
    const filtered = queue.filter((q) => q.attemptId !== meta.attemptId);
    window.localStorage.setItem(
      SECURITY_SYNC_QUEUE_KEY,
      JSON.stringify([meta, ...filtered].slice(0, 100))
    );
  } catch {}
}

export function loadPendingSecuritySyncQueue(): ResultSecurityMetadata[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SECURITY_SYNC_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ResultSecurityMetadata[]) : [];
  } catch {
    return [];
  }
}

export function removePendingSecuritySync(attemptId: string): void {
  if (typeof window === "undefined") return;
  try {
    const queue = loadPendingSecuritySyncQueue().filter(
      (q) => q.attemptId !== attemptId
    );
    window.localStorage.setItem(SECURITY_SYNC_QUEUE_KEY, JSON.stringify(queue));
  } catch {}
}

const OFFLINE_TEST_SUBMISSION_QUEUE_KEY =
  "dualedge_offline_test_submissions_v1";

export interface PendingOfflineTestSubmission {
  attemptId: string;
  studentId: string;
  testPaperId: string;
  answers: Record<string, number | null>;
  timeTakenSeconds: number;
  securityMetadata?: {
    securityStatus: ExamSecurityStatus;
    cheatingAttempts: number;
    finalViolationReason: string;
    autoSubmittedBySecurity: boolean;
    violations: ExamSecurityViolation[];
  };
  queuedAt: string;
}

export function loadPendingOfflineSubmissions(): PendingOfflineTestSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_TEST_SUBMISSION_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as PendingOfflineTestSubmission[])
      : [];
  } catch {
    return [];
  }
}

export function enqueuePendingOfflineSubmission(
  entry: PendingOfflineTestSubmission
): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadPendingOfflineSubmissions().filter(
      (x) => x.attemptId !== entry.attemptId
    );
    window.localStorage.setItem(
      OFFLINE_TEST_SUBMISSION_QUEUE_KEY,
      JSON.stringify([entry, ...existing].slice(0, 50))
    );
  } catch {}
}

export function removePendingOfflineSubmission(attemptId: string): void {
  if (typeof window === "undefined") return;
  try {
    const next = loadPendingOfflineSubmissions().filter(
      (x) => x.attemptId !== attemptId
    );
    window.localStorage.setItem(
      OFFLINE_TEST_SUBMISSION_QUEUE_KEY,
      JSON.stringify(next)
    );
  } catch {}
}

type WebkitDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type WebkitElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

export function supportsBrowserFullscreen(): boolean {
  if (typeof document === "undefined") return false;
  const doc = document as WebkitDocument;
  const el = document.documentElement as WebkitElement | null;
  const enabled = Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
  const hasMethod = Boolean(
    el &&
      (typeof el.requestFullscreen === "function" ||
        typeof el.webkitRequestFullscreen === "function")
  );
  return enabled && hasMethod;
}

export function isDocumentInFullscreen(): boolean {
  if (typeof document === "undefined") return false;
  const doc = document as WebkitDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export async function requestBrowserFullscreen(): Promise<boolean> {
  if (typeof document === "undefined") return false;
  if (isDocumentInFullscreen()) return true;
  if (!supportsBrowserFullscreen()) return false;
  const el = document.documentElement as WebkitElement;
  try {
    if (typeof el.requestFullscreen === "function") {
      await el.requestFullscreen();
    } else if (typeof el.webkitRequestFullscreen === "function") {
      await el.webkitRequestFullscreen();
    }
    return isDocumentInFullscreen();
  } catch {
    return false;
  }
}

export async function exitBrowserFullscreen(): Promise<void> {
  if (typeof document === "undefined") return;
  if (!isDocumentInFullscreen()) return;
  const doc = document as WebkitDocument;
  try {
    if (typeof doc.exitFullscreen === "function") {
      await doc.exitFullscreen();
    } else if (typeof doc.webkitExitFullscreen === "function") {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore errors when document is already exiting fullscreen
  }
}

/**
 * Tracks browser-initiated getDisplayMedia streams created in the same browsing context
 * without ever requesting screen-sharing permission from the user.
 */
declare global {
  interface Window {
    __decActiveCaptureStreams?: Set<MediaStream>;
    __decDisplayMediaHooked?: boolean;
  }
}

export function installDisplayCaptureTracker(): void {
  if (typeof window === "undefined" || window.__decDisplayMediaHooked) return;
  window.__decDisplayMediaHooked = true;
  if (!window.__decActiveCaptureStreams) {
    window.__decActiveCaptureStreams = new Set<MediaStream>();
  }

  const mediaDevices = window.navigator?.mediaDevices;
  if (mediaDevices && typeof mediaDevices.getDisplayMedia === "function") {
    const originalGetDisplayMedia = mediaDevices.getDisplayMedia.bind(mediaDevices);
    mediaDevices.getDisplayMedia = async (...args) => {
      const stream = await originalGetDisplayMedia(...args);
      window.__decActiveCaptureStreams?.add(stream);
      for (const track of stream.getTracks()) {
        track.addEventListener("ended", () => {
          if (stream.getTracks().every((t) => t.readyState === "ended")) {
            window.__decActiveCaptureStreams?.delete(stream);
          }
        });
      }
      return stream;
    };
  }
}

/**
 * Checks only reliably browser-exposed screen capture state in the current context.
 * Does NOT prompt the user with getDisplayMedia() and does NOT claim to detect external OS recorders.
 */
export function detectActiveScreenCapture(): ScreenCaptureCheckResult {
  if (typeof window === "undefined") return { detected: false };

  const tracked = window.__decActiveCaptureStreams;
  if (tracked && tracked.size > 0) {
    for (const stream of tracked) {
      const liveDisplayTrack = stream.getVideoTracks().some((t) => {
        if (t.readyState !== "live") return false;
        const settings = typeof t.getSettings === "function" ? t.getSettings() : {};
        const surface = (settings as MediaTrackSettings & { displaySurface?: string })
          .displaySurface;
        return (
          !surface ||
          surface === "monitor" ||
          surface === "window" ||
          surface === "browser"
        );
      });
      if (liveDisplayTrack) {
        return {
          detected: true,
          reason:
            "Active browser screen-sharing session detected in this tab/window.",
        };
      }
    }
  }

  // Check active video elements in DOM that carry a live display-capture MediaStream
  if (typeof document !== "undefined") {
    const videos = document.querySelectorAll("video");
    for (const video of videos) {
      const srcObj = video.srcObject;
      if (srcObj && typeof MediaStream !== "undefined" && srcObj instanceof MediaStream) {
        const hasLiveDisplayTrack = srcObj.getVideoTracks().some((t) => {
          if (t.readyState !== "live") return false;
          const settings =
            typeof t.getSettings === "function" ? t.getSettings() : {};
          const surface = (settings as MediaTrackSettings & { displaySurface?: string })
            .displaySurface;
          return (
            surface === "monitor" ||
            surface === "window" ||
            surface === "browser"
          );
        });
        if (hasLiveDisplayTrack) {
          return {
            detected: true,
            reason: "Active screen capture stream detected on page.",
          };
        }
      }
    }
  }

  return { detected: false };
}
