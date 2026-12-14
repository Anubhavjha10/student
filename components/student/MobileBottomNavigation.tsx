"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import {
  MOBILE_BOTTOM_NAV,
  PORTAL_MORE_ITEMS,
  isNavPathActive,
} from "@/components/student/portal-nav-config";

interface MobileBottomNavigationProps {
  moreOpen: boolean;
  onOpenMore: () => void;
}

export default function MobileBottomNavigation({
  moreOpen,
  onOpenMore,
}: MobileBottomNavigationProps) {
  const pathname = usePathname();

  const isMoreRouteActive = PORTAL_MORE_ITEMS.some(
    (item) =>
      item.href !== "/student/my-tests" && isNavPathActive(pathname, item.href)
  );

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      data-testid="mobile-bottom-nav"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-8px_28px_rgba(11,28,57,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
        {MOBILE_BOTTOM_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            !moreOpen &&
            isNavPathActive(pathname, item.href, item.matchPrefixes);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${
                active
                  ? "text-[#0D5EF4]"
                  : "text-[#5C6B7F] hover:text-[#0B1C39]"
              }`}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-b-full bg-[#0D5EF4]" />
              )}
              <Icon className="w-5 h-5" />
              <span className="leading-none">{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onOpenMore}
          aria-expanded={moreOpen}
          data-testid="mobile-more-trigger"
          className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${
            moreOpen || isMoreRouteActive
              ? "text-[#0D5EF4]"
              : "text-[#5C6B7F] hover:text-[#0B1C39]"
          }`}
        >
          {(moreOpen || isMoreRouteActive) && (
            <span className="absolute top-0 h-0.5 w-8 rounded-b-full bg-[#0D5EF4]" />
          )}
          <MoreHorizontal className="w-5 h-5" />
          <span className="leading-none">More</span>
        </button>
      </div>
    </nav>
  );
}
