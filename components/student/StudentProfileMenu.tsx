"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  LogOut,
  PlayCircle,
  Receipt,
  Settings,
  User,
} from "lucide-react";
import { usePlatform } from "@/lib/context/PlatformContext";
import { mainSiteHref } from "@/lib/config/portal-config";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function StudentProfileMenu() {
  const router = useRouter();
  const { currentUser, studentProfile, logout } = usePlatform();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayName =
    currentUser?.fullName || studentProfile.fullName || "Student";
  const email = currentUser?.email || studentProfile.email || "";
  const initials = getInitials(displayName);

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
        aria-label="Student profile menu"
        className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full dec-glass-surface border text-white transition-colors"
      >
        <span className="w-8 h-8 rounded-full bg-[#0D5EF4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow">
          {initials}
        </span>
        <span className="hidden md:block text-xs xl:text-sm font-semibold text-white max-w-[150px] truncate">
          {displayName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-300 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white text-[#0B1C39] border border-slate-200 shadow-[0_20px_50px_rgba(2,10,28,0.22)] z-50 overflow-hidden"
        >
          <div className="px-4 py-3.5 border-b border-slate-100 bg-[#FAFCFF]">
            <p className="text-sm font-extrabold text-[#0B1C39] truncate">
              {displayName}
            </p>
            {email && (
              <p className="text-xs text-[#5C6B7F] truncate mt-0.5">{email}</p>
            )}
          </div>

          <div className="p-1.5 space-y-0.5 text-xs font-semibold">
            <Link
              href="/student/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#EFF7FF] hover:text-[#0D5EF4] transition-colors"
            >
              <User className="w-4 h-4 text-[#0D5EF4]" />
              <span>My Profile</span>
            </Link>
            <Link
              href="/student/my-tests"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#EFF7FF] hover:text-[#0D5EF4] transition-colors"
            >
              <PlayCircle className="w-4 h-4 text-[#0D5EF4]" />
              <span>My Purchased Tests</span>
            </Link>
            <Link
              href="/student/orders"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#EFF7FF] hover:text-[#0D5EF4] transition-colors"
            >
              <Receipt className="w-4 h-4 text-[#0D5EF4]" />
              <span>Orders &amp; Receipts</span>
            </Link>
            <Link
              href="/student/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#EFF7FF] hover:text-[#0D5EF4] transition-colors"
            >
              <Settings className="w-4 h-4 text-[#0D5EF4]" />
              <span>Settings</span>
            </Link>
            <a
              href={mainSiteHref("/")}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#EFF7FF] hover:text-[#0D5EF4] transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-[#5C6B7F]" />
              <span>View Public Website</span>
            </a>
          </div>

          <div className="p-1.5 border-t border-slate-100">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
