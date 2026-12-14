"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Search, X } from "lucide-react";
import StudentShell from "@/components/student/StudentShell";
import CourseCard from "@/components/courses/CourseCard";
import EmptyState from "@/components/ui/EmptyState";
import { usePlatform } from "@/lib/context/PlatformContext";
import type { CourseMainCategory } from "@/lib/types/platform";

export default function StudentCoursesPage() {
  const { courses, enrolledCourseIds } = usePlatform();
  const [filter, setFilter] = useState<"All" | CourseMainCategory>("All");
  const [query, setQuery] = useState("");

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.isPublished && !c.isArchived),
    [courses]
  );
  const enrolled = useMemo(
    () => publishedCourses.filter((c) => enrolledCourseIds.includes(c.id)),
    [publishedCourses, enrolledCourseIds]
  );
  const catalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedCourses.filter((c) => {
      if (filter !== "All" && c.category !== filter) return false;
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.subCategory.toLowerCase().includes(q) &&
        !c.shortDescription.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [publishedCourses, filter, query]);

  return (
    <StudentShell
      title="Courses & Packages"
      subtitle="Access your active enrollments and explore structured preparation tracks."
    >
      <div className="space-y-7">
        {/* Enrolled Courses */}
        <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-[0_10px_28px_rgba(11,28,57,0.05)]">
          <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#0B1C39]">
                  My Enrolled Courses ({enrolled.length})
                </h2>
                <p className="text-xs text-[#5C6B7F]">
                  Active programs unlocked on your account
                </p>
              </div>
            </div>
          </div>

          {enrolled.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#5C6B7F] bg-[#F8FAFF] border border-dashed border-slate-200 rounded-xl p-4">
              No active enrollments yet. Explore the preparation catalog below.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrolled.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl bg-[#F8FAFF] border border-slate-200/90 p-4 flex items-center justify-between gap-4 hover:border-[#0D5EF4]/40 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Enrolled</span>
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-[#0B1C39] truncate">
                      {c.title}
                    </h3>
                    <p className="text-xs text-[#5C6B7F] mt-0.5">
                      {c.duration} • {c.testPapersCount} Test Papers
                    </p>
                  </div>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="shrink-0 inline-flex items-center gap-1 bg-[#0D5EF4] hover:bg-[#0A4BD0] text-white text-xs font-bold px-4 py-2 rounded-full transition-colors"
                  >
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* All Catalog */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/85 p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(["All", "Engineering", "Medical", "Technical"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                      filter === tab
                        ? "bg-[#0D5EF4] text-white shadow-sm"
                        : "bg-[#F4F8FF] border border-slate-200 text-[#0B1C39] hover:border-[#0D5EF4]/40"
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search courses..."
                className="w-full rounded-full bg-[#F4F8FF] border border-slate-200 pl-9 pr-8 py-2 text-xs sm:text-sm text-[#0B1C39] focus:bg-white focus:border-[#0D5EF4] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1C39]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {catalog.length === 0 ? (
            <EmptyState
              compact
              icon={BookOpen}
              title={
                publishedCourses.length === 0
                  ? "No courses listed yet"
                  : "No courses match your filters"
              }
              description="Published preparation courses will appear here once added."
              action={
                filter !== "All" || query
                  ? {
                      label: "Show All Courses",
                      onClick: () => {
                        setFilter("All");
                        setQuery("");
                      },
                    }
                  : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {catalog.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </div>
    </StudentShell>
  );
}
