"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Headphones, LogIn, ShieldAlert } from "lucide-react";
import { usePlatform } from "@/lib/context/PlatformContext";
import ScrollReveal from "@/components/motion/ScrollReveal";
import StudentPortalHeader from "@/components/student/StudentPortalHeader";
import MobileBottomNavigation from "@/components/student/MobileBottomNavigation";
import MobileMoreSheet from "@/components/student/MobileMoreSheet";
import LoadingState from "@/components/student/LoadingState";
import { HeroBannerArtwork } from "@/components/student/StudentPortalVisuals";

export default function StudentShell({
  title,
  subtitle,
  hidePageHeader = false,
  headerAction,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Dashboard uses its own custom Welcome Hero banner matching the reference */
  hidePageHeader?: boolean;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, authHydrated } = usePlatform();
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const isAuthenticated = Boolean(currentUser);

  useEffect(() => {
    if (!authHydrated || isAuthenticated) return;
    const currentSearch =
      typeof window !== "undefined" ? window.location.search : "";
    const target = `${pathname}${currentSearch}`;
    router.replace(`/login?redirect=${encodeURIComponent(target)}`);
  }, [authHydrated, isAuthenticated, pathname, router]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FF] text-[#0B1C39] overflow-x-hidden">
      {/* Unified Two-Row Desktop Header & Compact Mobile Header */}
      <StudentPortalHeader />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {!authHydrated ? (
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-10">
            <LoadingState message="Verifying student session..." />
          </main>
        ) : !isAuthenticated ? (
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-10">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center space-y-4 max-w-lg mx-auto my-8 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-[#EFF7FF] text-[#0D5EF4] flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-extrabold text-[#0B1C39]">
                Student Sign-In Required
              </h2>
              <p className="text-xs sm:text-sm text-[#5C6B7F]">
                Please sign in to access your unlocked test papers, courses,
                exam results, and admission tracking.
              </p>
              <Link
                href={`/login?redirect=${encodeURIComponent(pathname)}`}
                className="inline-flex items-center gap-2 bg-[#0D5EF4] hover:bg-[#0A4BD0] text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-full transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Go to Student Login</span>
              </Link>
            </div>
          </main>
        ) : (
          <div className="flex-1 flex flex-col">
            {/* Compact Midnight-Navy Subpage Banner (for non-dashboard pages) */}
            {!hidePageHeader ? (
              <>
                <section className="relative dec-portal-subhero bg-[#031531] text-white overflow-hidden">
                  <HeroBannerArtwork subtle={Boolean(headerAction)} />
                  <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0 max-w-2xl">
                      <h1 className="text-xl sm:text-2xl lg:text-[28px] font-extrabold tracking-tight text-white">
                        {title}
                      </h1>
                      {subtitle && (
                        <p className="mt-1 text-xs sm:text-sm text-sky-100/85 leading-relaxed">
                          {subtitle}
                        </p>
                      )}
                      <div className="mt-3 h-1 w-14 rounded-full bg-[#FACC15]" />
                    </div>
                    {headerAction && (
                      <div className="shrink-0">{headerAction}</div>
                    )}
                  </div>
                </section>

                <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-10">
                  <ScrollReveal variant="fade" duration={0.4} immediate>
                    {children}
                  </ScrollReveal>
                </main>
              </>
            ) : (
              <main className="flex-1 w-full pb-24 lg:pb-10">
                <ScrollReveal variant="fade" duration={0.4} immediate>
                  {children}
                </ScrollReveal>
              </main>
            )}
          </div>
        )}
      </div>

      {/* Desktop Portal Footer Bar (Matches reference bottom bar) */}
      <footer className="hidden lg:block bg-white border-t border-slate-200/80 py-3.5 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs text-[#5C6B7F]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#0B1C39]">DualEdge Careers</span>
            <span className="text-slate-300">|</span>
            <span>Student Portal</span>
          </div>
          <div className="flex items-center gap-2">
            <Headphones className="w-3.5 h-3.5 text-[#0D5EF4]" />
            <span>
              Need help? Call{" "}
              <a
                href="tel:+918287114669"
                className="font-bold text-[#0B1C39] hover:text-[#0D5EF4] transition-colors"
              >
                +91 82871 14669
              </a>
            </span>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed 5-Item Bottom Navigation + More Bottom Sheet */}
      <MobileBottomNavigation
        moreOpen={mobileMoreOpen}
        onOpenMore={() => setMobileMoreOpen(true)}
      />
      <MobileMoreSheet
        open={mobileMoreOpen}
        onClose={() => setMobileMoreOpen(false)}
      />
    </div>
  );
}
