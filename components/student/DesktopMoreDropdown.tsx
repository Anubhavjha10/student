"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ExternalLink, LogOut, MoreHorizontal } from "lucide-react";
import {
  PORTAL_MORE_ITEMS,
  isNavPathActive,
} from "@/components/student/portal-nav-config";
import { usePlatform } from "@/lib/context/PlatformContext";
import { mainSiteHref } from "@/lib/config/portal-config";

export default function DesktopMoreDropdown() {
  const pathname = usePathname();
  const router = useRouter();
  const { notifications, logout } = usePlatform();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const isSecondaryActive = PORTAL_MORE_ITEMS.some(
    (item) =>
      item.href !== "/student/applications" &&
      item.href !== "/student/my-tests" &&
      isNavPathActive(pathname, item.href)
  );

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleLogout = () => {
    setOpen(false);
    logout();
    router.push("/login");
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        data-testid="desktop-more-trigger"
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs xl:text-[13px] font-bold whitespace-nowrap transition-all ${
          open || isSecondaryActive
            ? "bg-[#0D5EF4] text-white shadow-[0_6px_18px_rgba(13,94,244,0.35)]"
            : "text-slate-200 hover:text-white hover:bg-white/[0.08]"
        }`}
      >
        <MoreHorizontal className="w-4 h-4 shrink-0" />
        <span>More</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          data-testid="desktop-more-menu"
          className="absolute right-0 mt-2.5 w-[440px] rounded-2xl bg-white text-[#0B1C39] border border-slate-200 shadow-[0_24px_60px_rgba(2,10,28,0.25)] z-50 overflow-hidden"
        >
          <div className="px-4 py-2.5 bg-[#FAFCFF] border-b border-slate-100 flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5C6B7F]">
              All Portal Sections
            </span>
            <span className="text-[11px] font-semibold text-[#0D5EF4]">
              Student Workspace
            </span>
          </div>

          <div className="p-2 grid grid-cols-2 gap-1">
            {PORTAL_MORE_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavPathActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-start gap-2.5 rounded-xl p-2.5 transition-colors ${
                    active
                      ? "bg-[#EFF7FF] text-[#0D5EF4]"
                      : "hover:bg-slate-50 text-[#0B1C39]"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      active
                        ? "bg-[#0D5EF4] text-white"
                        : "bg-[#EFF7FF] text-[#0D5EF4]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold truncate">
                        {item.label}
                      </span>
                      {item.href === "/student/notifications" &&
                        unreadCount > 0 && (
                          <span className="bg-amber-400 text-[#0B1C39] text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
                            {unreadCount}
                          </span>
                        )}
                    </div>
                    {item.description && (
                      <p className="text-[10px] text-[#5C6B7F] truncate mt-0.5">
                        {item.description}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="px-3 py-2.5 bg-[#FAFCFF] border-t border-slate-100 flex items-center justify-between gap-2">
            <a
              href={mainSiteHref("/")}
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1C39] hover:text-[#0D5EF4] px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Public Website</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
