"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, FileQuestion, Lock, PlayCircle } from "lucide-react";
import StudentShell from "@/components/student/StudentShell";
import TestPaperCard from "@/components/tests/TestPaperCard";
import EmptyState from "@/components/ui/EmptyState";
import { usePlatform } from "@/lib/context/PlatformContext";

export default function StudentMyTestsPage() {
  const { testPapers, isTestUnlocked, orders } = usePlatform();

  const unlockedTests = testPapers.filter(
    (t) => t.isPublished && !t.isArchived && isTestUnlocked(t)
  );
  const pendingOrders = orders.filter((o) => o.status === "Pending");

  return (
    <StudentShell
      title="My Purchased & Unlocked Tests"
      subtitle="Free sample mock tests and tests unlocked after verified Razorpay payment."
      headerAction={
        <Link
          href="/student/test-papers"
          className="inline-flex items-center gap-2 rounded-full bg-[#0D5EF4] hover:bg-[#0A4BD0] px-4 py-2 text-xs font-bold text-white shadow transition-colors"
        >
          <span>Browse All Tests</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-6">
        {pendingOrders.length > 0 && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-4 text-xs sm:text-sm text-amber-950 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                You have <strong>{pendingOrders.length}</strong> pending
                order(s). Paid test papers remain locked until payment
                verification is completed.
              </span>
            </div>
            <Link
              href="/student/orders"
              className="font-bold text-amber-900 underline"
            >
              View Orders
            </Link>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-[0_10px_28px_rgba(11,28,57,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#EFF7FF] text-[#0D5EF4] flex items-center justify-center">
                <PlayCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#0B1C39]">
                  Ready to Attempt ({unlockedTests.length})
                </h2>
                <p className="text-xs text-[#5C6B7F]">
                  Launch fullscreen CBT examinations anytime
                </p>
              </div>
            </div>

            <Link
              href="/student/test-papers"
              className="text-xs font-bold text-[#0D5EF4] hover:underline inline-flex items-center gap-1"
            >
              <span>Explore Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {unlockedTests.length === 0 ? (
            <EmptyState
              compact
              icon={FileQuestion}
              title="No unlocked test papers available yet"
              description="Free sample mock tests and paid test papers unlocked after checkout will appear here."
              action={{ label: "Browse Test Papers", href: "/student/test-papers" }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {unlockedTests.map((test) => (
                <TestPaperCard key={test.id} test={test} />
              ))}
            </div>
          )}
        </div>
      </div>
    </StudentShell>
  );
}
