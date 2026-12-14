"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { FileQuestion, PlayCircle, Search, X } from "lucide-react";
import StudentShell from "@/components/student/StudentShell";
import TestPaperCard from "@/components/tests/TestPaperCard";
import EmptyState from "@/components/ui/EmptyState";
import { usePlatform } from "@/lib/context/PlatformContext";

export default function StudentTestPapersPage() {
  const { testPapers } = usePlatform();
  const [categoryFilter, setCategoryFilter] = useState<
    "All" | "Engineering" | "Medical"
  >("All");
  const [accessFilter, setAccessFilter] = useState<"All" | "Free" | "Paid">(
    "All"
  );
  const [examFilter, setExamFilter] = useState<string>("All");
  const [query, setQuery] = useState("");

  const publishedTests = useMemo(
    () => testPapers.filter((t) => t.isPublished && !t.isArchived),
    [testPapers]
  );

  const examOptions = useMemo(() => {
    const set = new Set<string>();
    publishedTests.forEach((t) => {
      if (t.examCategory?.trim()) set.add(t.examCategory.trim());
    });
    return ["All", ...Array.from(set)];
  }, [publishedTests]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedTests.filter((t) => {
      if (categoryFilter !== "All" && t.mainCategory !== categoryFilter) {
        return false;
      }
      if (accessFilter === "Free" && !t.isFree) return false;
      if (accessFilter === "Paid" && t.isFree) return false;
      if (examFilter !== "All" && t.examCategory?.trim() !== examFilter) {
        return false;
      }
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.subject.toLowerCase().includes(q) &&
        !t.examCategory.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [publishedTests, categoryFilter, accessFilter, examFilter, query]);

  return (
    <StudentShell
      title="Test Papers"
      subtitle="Attempt free diagnostic mocks or purchase Engineering & Medical test papers."
      headerAction={
        <Link
          href="/student/my-tests"
          className="inline-flex items-center gap-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 px-4 py-2 text-xs font-bold text-white transition-colors"
        >
          <PlayCircle className="w-4 h-4 text-[#FACC15]" />
          <span>My Unlocked Tests</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Search & Filter Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200/85 p-4 sm:p-5 shadow-[0_8px_24px_rgba(11,28,57,0.04)] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
              {(["All", "Engineering", "Medical"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                    categoryFilter === cat
                      ? "bg-[#0D5EF4] text-white shadow-sm"
                      : "bg-[#F4F8FF] border border-slate-200 text-[#0B1C39] hover:border-[#0D5EF4]/40"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search JEE, NEET, subject..."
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

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              {(["All", "Free", "Paid"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAccessFilter(mode)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                    accessFilter === mode
                      ? "bg-[#0B1C39] text-white"
                      : "bg-slate-100 text-[#5C6B7F] hover:text-[#0B1C39]"
                  }`}
                >
                  {mode === "All" ? "All Access" : `${mode} Tests`}
                </button>
              ))}

              {examOptions.length > 2 && (
                <select
                  value={examFilter}
                  onChange={(e) => setExamFilter(e.target.value)}
                  aria-label="Filter by exam"
                  className="rounded-full bg-[#F4F8FF] border border-slate-200 px-3 py-1 text-[11px] font-bold text-[#0B1C39] focus:outline-none focus:border-[#0D5EF4]"
                >
                  {examOptions.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex === "All" ? "All Exams" : ex}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <span className="text-xs font-semibold text-[#5C6B7F]">
              Showing <strong className="text-[#0B1C39]">{items.length}</strong>{" "}
              published test paper{items.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon={FileQuestion}
            title="No test papers match your filters"
            description="Published Engineering and Medical mock test papers will appear here once available."
            action={
              categoryFilter !== "All" ||
              accessFilter !== "All" ||
              examFilter !== "All" ||
              query
                ? {
                    label: "Reset Filters",
                    onClick: () => {
                      setCategoryFilter("All");
                      setAccessFilter("All");
                      setExamFilter("All");
                      setQuery("");
                    },
                  }
                : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {items.map((test) => (
              <TestPaperCard key={test.id} test={test} />
            ))}
          </div>
        )}
      </div>
    </StudentShell>
  );
}
