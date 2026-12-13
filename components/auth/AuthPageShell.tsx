"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Headphones, Menu, X } from "lucide-react";
import { mainSiteHref } from "@/lib/config/portal-config";
import {
  DesktopEducationalBackdrop,
  MobileEducationalBackdrop,
} from "@/components/auth/LoginVisualBackdrop";

export interface AuthBenefitItem {
  icon: React.ReactNode;
  text: string;
}

interface AuthPageShellProps {
  /** Test identifier prefix for desktop/mobile containers */
  testIdPrefix: string;
  /** Desktop & mobile main heading (supports golden highlighted spans) */
  heading: React.ReactNode;
  /** Supporting paragraph below the heading */
  supportingText: string;
  /** Optional benefit rows rendered on the desktop left column */
  benefits?: AuthBenefitItem[];
  /** Right/main authentication card content */
  renderCard: (opts: { compact: boolean }) => React.ReactNode;
  /** Optional redirect query string preserved across Login/Signup links in mobile menu */
  loginHref?: string;
  signupHref?: string;
}

export default function AuthPageShell({
  testIdPrefix,
  heading,
  supportingText,
  benefits,
  renderCard,
  loginHref = "/login",
  signupHref = "/signup",
}: AuthPageShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* =====================================================================
          1. DESKTOP / PC SPLIT-SCREEN VIEW (>= 1024px)
      ====================================================================== */}
      <div
        data-testid={`${testIdPrefix}-desktop-view`}
        className="hidden lg:flex relative h-screen w-screen overflow-hidden flex-col justify-between bg-[#020C1E] text-white"
      >
        <DesktopEducationalBackdrop />

        {/* Desktop Top Navigation Row */}
        <header className="relative z-20 w-full flex items-center justify-between px-8 xl:px-14 pt-6 shrink-0">
          <a
            href={mainSiteHref("/")}
            className="inline-flex items-center gap-2.5 bg-white rounded-full px-4 py-1.5 shadow-[0_10px_28px_rgba(2,10,24,0.45)]"
          >
            <div className="relative w-8 h-8 shrink-0">
              <Image
                src="/DEC-logo.png"
                alt="DualEdge Careers Logo"
                fill
                sizes="32px"
                className="object-contain"
                priority
              />
            </div>
            <div className="leading-tight pr-1">
              <div className="text-[13px] font-extrabold text-[#0B1C39]">
                DualEdge Careers
              </div>
              <div className="text-[11px] font-bold text-[#0D5EF4]">
                Student Portal
              </div>
            </div>
          </a>

          <a
            href={mainSiteHref("/")}
            className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold text-slate-200 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </a>
        </header>

        {/* Desktop Split Content: Left (~44%) Editorial + Right (~56%) Card */}
        <main className="relative z-10 flex-1 w-full flex items-center px-8 xl:px-14 min-h-0">
          {/* Left Section */}
          <section className="w-[43%] xl:w-[44%] pr-4 xl:pr-8 flex flex-col justify-center">
            <div className="inline-flex self-start items-center rounded-full border border-white/25 bg-white/[0.06] px-4 py-1.5 text-[11px] font-bold tracking-[0.12em] uppercase text-slate-100">
              Zero Missed Opportunities
            </div>

            <h1 className="mt-5 text-[1.95rem] xl:text-[2.25rem] 2xl:text-[2.65rem] font-extrabold leading-[1.14] tracking-tight text-white max-w-[430px] 2xl:max-w-[490px]">
              {heading}
            </h1>

            <p className="mt-4 text-sm xl:text-[15px] text-slate-300 leading-relaxed max-w-[415px] 2xl:max-w-[460px]">
              {supportingText}
            </p>

            {benefits && benefits.length > 0 && (
              <div className="mt-6 space-y-3.5 text-xs xl:text-[14px] text-slate-100">
                {benefits.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Right Section */}
          <section className="w-[57%] xl:w-[56%] flex items-center justify-end xl:justify-center pl-12 xl:pl-28 2xl:pl-24">
            <div className="w-full max-w-[440px] xl:max-w-[460px]">
              {renderCard({ compact: false })}
            </div>
          </section>
        </main>

        {/* Desktop Bottom Helpline Row */}
        <footer className="relative z-10 w-full px-8 xl:px-14 pb-6 flex items-center gap-2 text-xs xl:text-[13px] text-slate-300 shrink-0">
          <Headphones className="w-4 h-4 text-sky-400 shrink-0" />
          <span>
            Need help signing in? Call Helpline{" "}
            <a
              href="tel:+918287114669"
              className="text-white font-bold hover:underline"
            >
              +91 82871 14669
            </a>
          </span>
        </footer>
      </div>

      {/* =====================================================================
          2. MOBILE & TABLET STACKED VIEW (< 1024px)
      ====================================================================== */}
      <div
        data-testid={`${testIdPrefix}-mobile-view`}
        className="lg:hidden relative min-h-dvh w-full overflow-x-hidden flex flex-col justify-between bg-[#020C1E] text-white"
      >
        <MobileEducationalBackdrop />

        {/* Mobile Top White Header Bar */}
        <header className="relative z-30 w-full bg-white text-[#0B1C39] px-4 py-2.5 flex items-center justify-between shadow-md">
          <a href={mainSiteHref("/")} className="inline-flex items-center gap-2.5">
            <div className="relative w-8 h-8 shrink-0">
              <Image
                src="/DEC-logo.png"
                alt="DualEdge Careers Logo"
                fill
                sizes="32px"
                className="object-contain"
                priority
              />
            </div>
            <div className="leading-tight">
              <div className="text-[13px] font-extrabold text-[#0B1C39]">
                DualEdge Careers
              </div>
              <div className="text-[10px] font-bold text-[#0D5EF4]">
                Student Portal
              </div>
            </div>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="p-2 rounded-lg text-[#0B1C39] hover:bg-slate-100 transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </header>

        {/* Mobile Hamburger Dropdown Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="relative z-30 bg-white/95 backdrop-blur-md text-[#0B1C39] border-b border-slate-200 px-4 py-3 space-y-1 shadow-lg"
          >
            <a
              href={mainSiteHref("/")}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold hover:bg-slate-100"
            >
              <span>Back to Website</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0D5EF4]" />
            </a>
            <Link
              href="/courses"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold hover:bg-slate-100"
            >
              <span>Courses &amp; Packages</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <Link
              href="/test-papers"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold hover:bg-slate-100"
            >
              <span>Mock Test Papers</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <Link
              href={loginHref}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-[#0D5EF4] hover:bg-blue-50"
            >
              <span>Student Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href={signupHref}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-[#0D5EF4] hover:bg-blue-50"
            >
              <span>Create Student Account</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </nav>
        )}

        {/* Mobile Main Stacked Body */}
        <main className="relative z-10 flex-1 w-full max-w-md mx-auto px-4 pt-16 pb-3 flex flex-col justify-center">
          {/* Mobile Introductory Content */}
          <div className="text-center px-3 mb-5">
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/[0.07] px-3.5 py-1 text-[10px] font-bold tracking-[0.12em] uppercase text-slate-100">
              Zero Missed Opportunities
            </span>

            <h1 className="mt-3 text-[24px] sm:text-[27px] font-extrabold leading-[1.18] tracking-tight text-white max-w-[310px] mx-auto">
              {heading}
            </h1>

            <p className="mt-2.5 text-xs sm:text-[13px] text-slate-200/90 leading-relaxed max-w-[335px] mx-auto">
              {supportingText}
            </p>
          </div>

          {renderCard({ compact: true })}
        </main>

        {/* Mobile Bottom Helpline Footer */}
        <footer className="relative z-10 w-full py-4 px-4 flex items-center justify-center gap-2 text-xs text-slate-200">
          <Headphones className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span>
            Need help? Call{" "}
            <a
              href="tel:+918287114669"
              className="font-bold text-white hover:underline"
            >
              +91 82871 14669
            </a>
          </span>
        </footer>
      </div>
    </>
  );
}
