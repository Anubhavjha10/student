"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, ArrowRight } from "lucide-react";
import { usePlatform } from "@/lib/context/PlatformContext";

export default function NotificationMenu({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    usePlatform();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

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

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open notifications"
        aria-expanded={open}
        className={`relative inline-flex items-center justify-center rounded-full border dec-glass-surface text-white transition-colors ${
          compact ? "h-9 w-9" : "h-10 w-10"
        }`}
      >
        <Bell className={compact ? "w-4 h-4" : "w-[18px] h-[18px]"} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center shadow">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-white text-[#0B1C39] border border-slate-200 shadow-[0_20px_50px_rgba(2,10,28,0.22)] z-50 overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-[#FAFCFF]">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-[#0B1C39]">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#EFF7FF] text-[#0D5EF4]">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => void markAllNotificationsRead()}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D5EF4] hover:underline"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto clean-scrollbar divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#5C6B7F]">
                No notifications yet. Exam &amp; admission updates will appear
                here.
              </div>
            ) : (
              notifications.slice(0, 5).map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    if (!n.isRead) markNotificationRead(n.id);
                  }}
                  className={`px-4 py-3 cursor-pointer transition-colors ${
                    n.isRead ? "bg-white hover:bg-slate-50" : "bg-[#F2F7FF]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                    <span className="text-[#0D5EF4] uppercase tracking-wider">
                      {n.category}
                    </span>
                    <span className="text-slate-400">{n.date}</span>
                  </div>
                  <p className="mt-0.5 text-xs font-bold text-[#0B1C39] line-clamp-1">
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C6B7F] line-clamp-2">
                    {n.message}
                  </p>
                </div>
              ))
            )}
          </div>

          <Link
            href="/student/notifications"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#F8FAFF] border-t border-slate-100 text-xs font-bold text-[#0D5EF4] hover:bg-blue-50 transition-colors"
          >
            <span>View All Notifications</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
