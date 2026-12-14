"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DESKTOP_PRIMARY_NAV,
  isNavPathActive,
} from "@/components/student/portal-nav-config";
import DesktopMoreDropdown from "@/components/student/DesktopMoreDropdown";

export default function DesktopPrimaryNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Student Portal Primary Navigation"
      data-testid="desktop-primary-nav"
      className="dec-portal-nav bg-[#061836] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 xl:gap-2 min-w-0">
          {DESKTOP_PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isNavPathActive(
              pathname,
              item.href,
              item.matchPrefixes
            );
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 px-3 xl:px-4 py-2 rounded-xl text-xs xl:text-[13px] font-bold whitespace-nowrap transition-all ${
                  active
                    ? "bg-[#0D5EF4] text-white shadow-[0_6px_18px_rgba(13,94,244,0.35)]"
                    : "text-slate-100 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="shrink-0">
          <DesktopMoreDropdown />
        </div>
      </div>
    </nav>
  );
}
