"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileQuestion,
  GraduationCap,
  History,
  MessageSquare,
  PlayCircle,
  Receipt,
  Sparkles,
  User,
  Zap,
} from "lucide-react";
import StudentShell from "@/components/student/StudentShell";
import DashboardStatCard from "@/components/student/DashboardStatCard";
import PerformanceCard from "@/components/student/PerformanceCard";
import EmptyState from "@/components/ui/EmptyState";
import {
  HeroBannerArtwork,
  PromoExamArtwork,
} from "@/components/student/StudentPortalVisuals";
import { usePlatform } from "@/lib/context/PlatformContext";

export default function StudentDashboardPage() {
  const {
    currentUser,
    studentProfile,
    applications,
    inquiries,
    enrolledCourseIds,
    testPapers,
    results,
    orders,
    isTestUnlocked,
    notifications,
  } = usePlatform();

  const studentName =
    currentUser?.fullName || studentProfile.fullName || "Student";

  const publishedTests = useMemo(
    () => testPapers.filter((t) => t.isPublished && !t.isArchived),
    [testPapers]
  );

  const unlockedTestsCount = useMemo(
    () => publishedTests.filter((t) => isTestUnlocked(t)).length,
    [publishedTests, isTestUnlocked]
  );

  const pendingInquiriesCount = inquiries.filter(
    (i) =>
      i.currentStatus !== "Closed" &&
      i.currentStatus !== "Admission Guidance Completed"
  ).length;

  const paidOrdersCount = orders.filter(
    (o) => o.status === "Payment Successful"
  ).length;

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;

  const avgScorePct =
    results.length > 0
      ? Math.round(
          results.reduce(
            (sum, r) => sum + (r.maxMarks > 0 ? (r.score / r.maxMarks) * 100 : 0),
            0
          ) / results.length
        )
      : 0;

  const avgAccuracyPct =
    results.length > 0
      ? Math.round(
          results.reduce((sum, r) => sum + (r.accuracyPercentage || 0), 0) /
            results.length
        )
      : 0;

  const totalCorrect = results.reduce((s, r) => s + r.correctCount, 0);
  const totalIncorrect = results.reduce((s, r) => s + r.incorrectCount, 0);
  const totalUnanswered = results.reduce((s, r) => s + r.unansweredCount, 0);

  const QUICK_ACTIONS = [
    {
      title: "Attempt Mock Test",
      href: "/student/my-tests",
      icon: PlayCircle,
      cardClass: "dec-quick-blue",
      iconClass: "dec-quick-blue-icon",
    },
    {
      title: "Browse Courses",
      href: "/student/courses",
      icon: BookOpen,
      cardClass: "dec-quick-emerald",
      iconClass: "dec-quick-emerald-icon",
    },
    {
      title: "View Results",
      href: "/student/results",
      icon: BarChart3,
      cardClass: "dec-quick-violet",
      iconClass: "dec-quick-violet-icon",
    },
    {
      title: "Update Profile",
      href: "/student/profile",
      icon: User,
      cardClass: "dec-quick-amber",
      iconClass: "dec-quick-amber-icon",
    },
  ];

  const SECONDARY_LINKS = [
    {
      label: "Admission Applications",
      value: applications.length,
      href: "/student/applications",
      icon: ClipboardList,
    },
    {
      label: "Active Inquiries",
      value: pendingInquiriesCount,
      href: "/student/inquiries",
      icon: MessageSquare,
    },
    {
      label: "Verified Orders",
      value: paidOrdersCount,
      href: "/student/orders",
      icon: Receipt,
    },
    {
      label: "Unread Alerts",
      value: unreadNotifCount,
      href: "/student/notifications",
      icon: Bell,
    },
  ];

  return (
    <StudentShell
      title="Student Dashboard"
      subtitle="Overview of your mock tests, score analytics, courses, and admission milestones."
      hidePageHeader
    >
      {/* 1. FULL-BLEED MIDNIGHT-NAVY WELCOME HERO BANNER */}
      <section
        data-testid="dashboard-welcome-hero"
        className="relative dec-portal-hero bg-[#03122A] text-white overflow-hidden"
      >
        <HeroBannerArtwork />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-9 pb-16 sm:pb-20">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border dec-glass-surface px-3.5 py-1 text-xs font-bold text-white">
              <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>Welcome Back</span>
            </span>

            <h1 className="mt-3 text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white leading-tight truncate">
              {studentName}
            </h1>

            <p className="mt-1.5 text-xs sm:text-base text-sky-100/90 font-medium max-w-[210px] sm:max-w-xl">
              Dream Big. Prepare Smart. Achieve More.
            </p>

            <div className="mt-3.5 h-1 w-14 rounded-full bg-[#FACC15]" />
          </div>
        </div>

        {/* Subtle curved transition edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px inset-x-0 h-5 bg-[#F4F8FF] rounded-t-[28px] sm:rounded-t-[36px]"
        />
      </section>

      {/* MAIN CONTENT WRAPPER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
        {/* 2. FOUR OVERLAPPING PRIMARY KPI STAT CARDS */}
        <div className="-mt-11 sm:-mt-14 relative z-20 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <DashboardStatCard
            label="Unlocked Mock Tests"
            mobileLabel="Mock Tests"
            value={unlockedTestsCount}
            icon={FileQuestion}
            href="/student/my-tests"
            accent="blue"
          />
          <DashboardStatCard
            label="Tests Completed"
            mobileLabel="Completed"
            value={results.length}
            icon={CheckCircle2}
            href="/student/results"
            accent="emerald"
          />
          <DashboardStatCard
            label="Average Score"
            mobileLabel="Avg Score"
            value={`${avgScorePct}%`}
            icon={Award}
            href="/student/results"
            accent="violet"
          />
          <DashboardStatCard
            label="Enrolled Courses"
            mobileLabel="Courses"
            value={enrolledCourseIds.length}
            icon={BookOpen}
            href="/student/courses"
            accent="amber"
          />
        </div>

        {/* 3. PERFORMANCE OVERVIEW + QUICK ACTIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <PerformanceCard
              results={results}
              avgScorePct={avgScorePct}
              avgAccuracyPct={avgAccuracyPct}
            />
            {results.length > 0 && (
              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="bg-white rounded-xl border border-slate-200/80 py-2.5 px-3 shadow-2xs">
                  <span className="text-[#5C6B7F] block text-[11px]">
                    Correct
                  </span>
                  <strong className="text-emerald-600 font-extrabold text-sm">
                    {totalCorrect}
                  </strong>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 py-2.5 px-3 shadow-2xs">
                  <span className="text-[#5C6B7F] block text-[11px]">
                    Incorrect
                  </span>
                  <strong className="text-rose-600 font-extrabold text-sm">
                    {totalIncorrect}
                  </strong>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 py-2.5 px-3 shadow-2xs">
                  <span className="text-[#5C6B7F] block text-[11px]">
                    Unanswered
                  </span>
                  <strong className="text-slate-600 font-extrabold text-sm">
                    {totalUnanswered}
                  </strong>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_10px_28px_rgba(11,28,57,0.05)] flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-[#EFF7FF] text-[#0D5EF4] flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
              <h2 className="text-base font-extrabold text-[#0B1C39]">
                Quick Actions
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-3.5 flex-1">
              {QUICK_ACTIONS.map((qa) => {
                const Icon = qa.icon;
                return (
                  <Link
                    key={qa.title}
                    href={qa.href}
                    className={`rounded-2xl border p-4 flex flex-col items-center justify-center text-center gap-2.5 transition-all hover:shadow-md ${qa.cardClass}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${qa.iconClass}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs sm:text-[13px] font-bold text-[#0B1C39] leading-snug">
                      {qa.title}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. RECENT ACTIVITY + PROMOTIONAL EXAM BANNER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* Recent Activity */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_10px_28px_rgba(11,28,57,0.05)]">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#EFF7FF] text-[#0D5EF4] flex items-center justify-center">
                  <History className="w-4 h-4" />
                </div>
                <h2 className="text-base font-extrabold text-[#0B1C39]">
                  Recent Activity
                </h2>
              </div>
              <Link
                href="/student/results"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0D5EF4] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {applications.length === 0 && results.length === 0 ? (
                <EmptyState
                  compact
                  icon={ClipboardList}
                  title="No recent activity yet"
                  description="Attempt a mock test or submit an admission application to track your progress here."
                  action={{
                    label: "Explore Test Papers",
                    href: "/student/test-papers",
                  }}
                />
              ) : (
                <>
                  {results.slice(0, 3).map((res) => (
                    <div
                      key={res.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFF] border border-slate-100"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#0B1C39] truncate">
                            You completed {res.testTitle}
                          </p>
                          <p className="text-[11px] text-[#5C6B7F]">
                            Score {res.score}/{res.maxMarks} • Accuracy{" "}
                            {res.accuracyPercentage}%
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-[#5C6B7F] shrink-0">
                        {res.submittedAt}
                      </span>
                    </div>
                  ))}

                  {applications.slice(0, 2).map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFF] border border-slate-100"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                          <GraduationCap className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#0B1C39] truncate">
                            Application {app.referenceNumber} ({app.stream})
                          </p>
                          <p className="text-[11px] text-[#5C6B7F]">
                            Status: {app.status}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-[#5C6B7F] shrink-0">
                        {app.lastUpdated}
                      </span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Promotional Exam Preparation Section (Educational Visuals Only) */}
          <div className="lg:col-span-5 relative rounded-2xl dec-portal-promo bg-[#03122A] text-white p-6 shadow-[0_14px_34px_rgba(2,10,28,0.25)] overflow-hidden flex flex-col justify-between min-h-[210px]">
            <PromoExamArtwork />

            <div className="relative z-10 max-w-[260px]">
              <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                Ace Your Exams With{" "}
                <span className="text-[#FACC15]">DualEdge Careers</span>
              </h2>
              <p className="mt-2 text-xs text-sky-100/85 font-medium">
                Mock Tests • Expert Guidance • Better Future
              </p>
            </div>

            <div className="relative z-10 mt-6">
              <Link
                href="/student/test-papers"
                className="inline-flex items-center gap-2 bg-white hover:bg-sky-50 text-[#0B1C39] text-xs sm:text-sm font-extrabold px-5 py-2.5 rounded-full shadow-md transition-colors"
              >
                <span>Start Now</span>
                <ArrowRight className="w-4 h-4 text-[#0D5EF4]" />
              </Link>
            </div>
          </div>
        </div>

        {/* 5. SECONDARY WORKSPACE METRICS & LATEST ALERTS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {SECONDARY_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="bg-white rounded-2xl border border-slate-200/80 hover:border-[#0D5EF4]/45 px-4 py-3.5 flex items-center justify-between gap-3 shadow-2xs transition-all"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#5C6B7F] truncate">
                    {item.label}
                  </p>
                  <p className="text-lg font-extrabold text-[#0B1C39]">
                    {item.value}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-[#EFF7FF] text-[#0D5EF4] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
              </Link>
            );
          })}
        </div>

        {notifications.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_10px_28px_rgba(11,28,57,0.05)]">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#EFF7FF] text-[#0D5EF4] flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </div>
                <h2 className="text-base font-extrabold text-[#0B1C39]">
                  Latest Alerts
                </h2>
              </div>
              <Link
                href="/student/notifications"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0D5EF4] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {notifications.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  className="p-3.5 rounded-xl bg-[#F8FAFF] border border-slate-100"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#0D5EF4]">
                    <span>{n.category}</span>
                    <span className="text-[#5C6B7F] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {n.date}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#0B1C39] truncate">
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5C6B7F] line-clamp-2">
                    {n.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </StudentShell>
  );
}
