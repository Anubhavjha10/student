"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock, ShoppingCart } from "lucide-react";
import StudentShell from "@/components/student/StudentShell";
import OnlineTestEngine from "@/components/tests/OnlineTestEngine";
import { usePlatform } from "@/lib/context/PlatformContext";
import {
  getTestPaperDetailApi,
  mapBackendPublicQuestionToFrontend,
  mapBackendTestPaperToFrontend,
} from "@/lib/services/platform-api";
import type { PublicTestQuestion, TestPaper } from "@/lib/types/platform";

export default function StudentTestAttemptPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug ? decodeURIComponent(params.slug) : "";

  const {
    currentUser,
    authHydrated,
    testPapers,
    questions,
    isTestUnlocked,
    addToCart,
  } = usePlatform();

  const [fetchedPaper, setFetchedPaper] = useState<TestPaper | null>(null);
  const [serverQuestions, setServerQuestions] = useState<PublicTestQuestion[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authHydrated && !currentUser) {
      router.replace(
        `/login?redirect=${encodeURIComponent(`/student/test-papers/${slug}`)}`
      );
    }
  }, [authHydrated, currentUser, router, slug]);

  useEffect(() => {
    let active = true;
    if (!slug) {
      setLoading(false);
      return;
    }

    const loadDetail = async () => {
      setLoading(true);
      try {
        const detail = await getTestPaperDetailApi(slug);
        if (!active) return;
        setFetchedPaper(mapBackendTestPaperToFrontend(detail.paper));
        setServerQuestions(
          (detail.questions || []).map(mapBackendPublicQuestionToFrontend)
        );
      } catch {
        // Fallback to PlatformContext cache when offline or local test paper
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadDetail();
    return () => {
      active = false;
    };
  }, [slug]);

  const resolvedPaper = useMemo(() => {
    if (fetchedPaper) return fetchedPaper;
    return (
      testPapers.find(
        (t) =>
          t.slug === slug ||
          t.id === slug
      ) ?? null
    );
  }, [fetchedPaper, testPapers, slug]);

  const fallbackQuestions = useMemo(() => {
    if (!resolvedPaper) return [];
    if (resolvedPaper.questionIds && resolvedPaper.questionIds.length > 0) {
      const idSet = new Set(resolvedPaper.questionIds);
      return questions.filter((q) => idSet.has(q.id));
    }
    return questions.filter((q) => q.testPaperId === resolvedPaper.id);
  }, [resolvedPaper, questions]);

  if (!authHydrated || !currentUser || loading) {
    return (
      <div className="min-h-dvh bg-[#020C1E] text-white flex items-center justify-center p-6">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin text-[#0D5EF4]" />
          <span>Loading Test Paper...</span>
        </div>
      </div>
    );
  }

  if (!resolvedPaper) {
    return (
      <StudentShell
        title="Test Paper Not Found"
        subtitle="The requested test paper could not be found or is unpublished."
      >
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center max-w-md mx-auto space-y-4">
          <p className="text-sm font-semibold text-[#5C6B7F]">
            Return to the Test Papers catalog to pick an active mock test.
          </p>
          <Link
            href="/student/test-papers"
            className="inline-flex items-center gap-2 bg-[#0D5EF4] text-white text-xs font-bold px-5 py-2.5 rounded-full"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Test Papers</span>
          </Link>
        </div>
      </StudentShell>
    );
  }

  if (!isTestUnlocked(resolvedPaper)) {
    return (
      <StudentShell
        title={resolvedPaper.title}
        subtitle="Unlock this test paper to enter the secured CBT exam interface."
      >
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center max-w-lg mx-auto space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold text-[#0B1C39]">
              Paid Test Paper Locked
            </h2>
            <p className="text-xs sm:text-sm text-[#5C6B7F]">
              Purchase this test paper (or an included test series / course
              package) to unlock full CBT exam access.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/student/test-papers"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-[#0B1C39]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                addToCart({
                  id: resolvedPaper.id,
                  itemType: "test_paper",
                  title: resolvedPaper.title,
                  price: resolvedPaper.price,
                });
                router.push("/checkout");
              }}
              className="inline-flex items-center gap-1.5 bg-[#0D5EF4] hover:bg-[#0A4BD0] text-white text-xs font-bold px-5 py-2.5 rounded-xl"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Unlock for ₹{resolvedPaper.price}</span>
            </button>
          </div>
        </div>
      </StudentShell>
    );
  }

  return (
    <OnlineTestEngine
      testPaper={resolvedPaper}
      serverQuestions={serverQuestions}
      rawQuestions={fallbackQuestions}
    />
  );
}
