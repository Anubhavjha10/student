"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, ExternalLink, LogOut, X } from "lucide-react";
import {
  PORTAL_MORE_ITEMS,
  isNavPathActive,
} from "@/components/student/portal-nav-config";
import { usePlatform } from "@/lib/context/PlatformContext";
import { mainSiteHref } from "@/lib/config/portal-config";
import DashboardInstallButton from "@/components/pwa/DashboardInstallButton";

interface MobileMoreSheetProps {
  open: boolean;
  onClose: () => void;
}

export default function MobileMoreSheet({ open, onClose }: MobileMoreSheetProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, studentProfile, notifications, logout } = usePlatform();

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const displayName =
    currentUser?.fullName || studentProfile.fullName || "Student";
  const email = currentUser?.email || studentProfile.email || "";

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleLogout = () => {
    onClose();
    logout();
    router.push("/login");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="More student portal sections"
      data-testid="mobile-more-sheet"
      className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-[#020C1E]/65 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-h-[86dvh] bg-white rounded-t-[28px] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle & Header */}
        <div className="px-5 pt-3 pb-3.5 border-b border-slate-100 bg-[#FAFCFF] shrink-0">
          <div className="mx-auto w-10 h-1 rounded-full bg-slate-300 mb-3" />
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#0B1C39] truncate">
                {displayName}
              </p>
              {email && (
                <p className="text-xs text-[#5C6B7F] truncate">{email}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="p-2 rounded-full bg-slate-100 text-[#0B1C39] hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Navigation Grid/List */}
        <div className="flex-1 overflow-y-auto clean-scrollbar p-4 space-y-2">
          <DashboardInstallButton variant="sheet" />

          {PORTAL_MORE_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavPathActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition-colors ${
                  active
                    ? "bg-[#EFF7FF] border-[#0D5EF4]/40 text-[#0D5EF4]"
                    : "bg-white border-slate-200/80 text-[#0B1C39] hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      active
                        ? "bg-[#0D5EF4] text-white"
                        : "bg-[#EFF7FF] text-[#0D5EF4]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold truncate">
                        {item.label}
                      </span>
                      {item.href === "/student/notifications" &&
                        unreadCount > 0 && (
                          <span className="bg-amber-400 text-[#0B1C39] text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                            {unreadCount}
                          </span>
                        )}
                    </div>
                    {item.description && (
                      <p className="text-[11px] text-[#5C6B7F] truncate">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>
            );
          })}

          <div className="pt-2 grid grid-cols-2 gap-2.5 pb-[env(safe-area-inset-bottom)]">
            <a
              href={mainSiteHref("/")}
              onClick={onClose}
              className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFF] py-3 px-3 text-xs font-bold text-[#0B1C39] hover:bg-slate-100"
            >
              <ExternalLink className="w-4 h-4 text-[#0D5EF4]" />
              <span>Public Website</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 rounded-2xl bg-rose-50 border border-rose-200 py-3 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
