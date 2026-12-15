"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { usePlatform } from "@/lib/context/PlatformContext";
import { PORTAL_SEARCH_ROUTES } from "@/components/student/portal-nav-config";
import DesktopPrimaryNavigation from "@/components/student/DesktopPrimaryNavigation";
import NotificationMenu from "@/components/student/NotificationMenu";
import StudentProfileMenu from "@/components/student/StudentProfileMenu";
import DashboardInstallButton from "@/components/pwa/DashboardInstallButton";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function StudentPortalHeader() {
  const router = useRouter();
  const { currentUser, studentProfile, courses, testPapers } = usePlatform();
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const displayName =
    currentUser?.fullName || studentProfile.fullName || "Student";
  const initials = getInitials(displayName);

  useEffect(() => {
    if (!searchFocused) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [searchFocused]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const routeMatches = PORTAL_SEARCH_ROUTES.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.keywords.some((k) => k.includes(q))
    ).map((r) => ({
      id: `route-${r.href}`,
      title: r.label,
      subtitle: r.category,
      href: r.href,
    }));

    const testMatches = testPapers
      .filter(
        (t) =>
          t.isPublished &&
          !t.isArchived &&
          (t.title.toLowerCase().includes(q) ||
            t.examCategory.toLowerCase().includes(q) ||
            t.mainCategory.toLowerCase().includes(q))
      )
      .slice(0, 3)
      .map((t) => ({
        id: `test-${t.id}`,
        title: t.title,
        subtitle: `Test Paper • ${t.mainCategory}`,
        href: "/student/test-papers",
      }));

    const courseMatches = courses
      .filter(
        (c) =>
          c.isPublished &&
          !c.isArchived &&
          (c.title.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q) ||
            c.subCategory.toLowerCase().includes(q))
      )
      .slice(0, 3)
      .map((c) => ({
        id: `course-${c.id}`,
        title: c.title,
        subtitle: `Course • ${c.category}`,
        href: "/student/courses",
      }));

    return [...routeMatches, ...testMatches, ...courseMatches].slice(0, 7);
  }, [courses, query, testPapers]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      setSearchFocused(false);
      setQuery("");
      router.push(searchResults[0].href);
    }
  };

  return (
    <header
      data-testid="student-portal-header"
      className="sticky top-0 z-40 w-full dec-portal-header bg-[#031229] text-white shadow-[0_6px_24px_rgba(2,10,28,0.22)] shrink-0"
    >
      {/* ===================================================================
          DESKTOP TWO-ROW HEADER (>= 1024px)
      ==================================================================== */}
      <div className="hidden lg:block">
        {/* Row 1: Brand + Search + Bell + Profile */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Left: Original DEC-logo + Brand + Tagline */}
          <Link
            href="/student/dashboard"
            className="flex items-center gap-3 shrink-0 group"
          >
            <div className="relative w-10 h-10 rounded-xl bg-white p-1 shadow-sm overflow-hidden shrink-0">
              <Image
                src="/DEC-logo.png"
                alt="DualEdge Careers Logo"
                fill
                sizes="40px"
                className="object-contain p-0.5"
                priority
              />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-extrabold tracking-tight text-white group-hover:text-sky-200 transition-colors">
                DualEdge Careers
              </div>
              <div className="text-[11px] font-medium text-sky-300/90">
                Zero Missed Opportunities.
              </div>
            </div>
          </Link>

          {/* Center: Search Bar */}
          <div ref={searchRef} className="relative flex-1 max-w-md">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search anything..."
                aria-label="Search portal sections, courses, or test papers"
                className="w-full rounded-full dec-glass-surface border focus:border-sky-400/60 pl-10 pr-9 py-2 text-xs xl:text-sm text-white placeholder:text-slate-300/80 focus:outline-none transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {searchFocused && query.trim() && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white text-[#0B1C39] border border-slate-200 shadow-[0_20px_50px_rgba(2,10,28,0.25)] overflow-hidden z-50">
                {searchResults.length === 0 ? (
                  <div className="px-4 py-4 text-xs text-[#5C6B7F] text-center">
                    No matching portal pages, tests, or courses found.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {searchResults.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => {
                          setSearchFocused(false);
                          setQuery("");
                        }}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#EFF7FF] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0B1C39] truncate">
                            {item.title}
                          </div>
                          <div className="text-[10px] font-semibold text-[#0D5EF4]">
                            {item.subtitle}
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Install App + Notification Bell + Profile Dropdown */}
          <div className="flex items-center gap-3 shrink-0">
            <DashboardInstallButton variant="header" />
            <NotificationMenu />
            <StudentProfileMenu />
          </div>
        </div>

        {/* Row 2: Full-width Primary Horizontal Navigation */}
        <DesktopPrimaryNavigation />
      </div>

      {/* ===================================================================
          MOBILE COMPACT HEADER (< 1024px)
      ==================================================================== */}
      <div
        data-testid="mobile-portal-header"
        className="lg:hidden px-4 h-15 flex items-center justify-between gap-3"
      >
        <Link
          href="/student/dashboard"
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="relative w-9 h-9 rounded-xl bg-white p-0.5 shadow-sm overflow-hidden shrink-0">
            <Image
              src="/DEC-logo.png"
              alt="DualEdge Careers Logo"
              fill
              sizes="36px"
              className="object-contain"
              priority
            />
          </div>
          <div className="leading-tight min-w-0">
            <div className="text-[13px] font-extrabold text-white truncate">
              DualEdge Careers
            </div>
            <div className="text-[10px] font-semibold text-sky-300 truncate">
              Student Portal
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <DashboardInstallButton variant="header-compact" />
          <NotificationMenu compact />
          <Link
            href="/student/profile"
            aria-label="Open student profile"
            className="w-9 h-9 rounded-full bg-[#0D5EF4] text-white text-xs font-extrabold flex items-center justify-center border border-white/20 shadow"
          >
            {initials}
          </Link>
        </div>
      </div>
    </header>
  );
}
