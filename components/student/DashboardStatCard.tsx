"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

export type StatCardAccent = "blue" | "emerald" | "violet" | "amber";

const ACCENT_CLASSES: Record<
  StatCardAccent,
  { iconClass: string; hoverBorder: string }
> = {
  blue: {
    iconClass: "dec-stat-icon-blue",
    hoverBorder: "hover:border-[#0D5EF4]/45",
  },
  emerald: {
    iconClass: "dec-stat-icon-emerald",
    hoverBorder: "hover:border-emerald-300",
  },
  violet: {
    iconClass: "dec-stat-icon-violet",
    hoverBorder: "hover:border-violet-300",
  },
  amber: {
    iconClass: "dec-stat-icon-amber",
    hoverBorder: "hover:border-amber-300",
  },
};

interface DashboardStatCardProps {
  label: string;
  mobileLabel?: string;
  value: string | number;
  icon: LucideIcon;
  href: string;
  accent?: StatCardAccent;
}

export default function DashboardStatCard({
  label,
  mobileLabel,
  value,
  icon: Icon,
  href,
  accent = "blue",
}: DashboardStatCardProps) {
  const styles = ACCENT_CLASSES[accent];

  return (
    <Link
      href={href}
      className={`group bg-white rounded-2xl border border-slate-200/80 ${styles.hoverBorder} p-4 sm:p-5 shadow-[0_12px_30px_rgba(11,28,57,0.06)] hover:shadow-[0_16px_38px_rgba(11,28,57,0.1)] transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 h-full`}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl ${styles.iconClass} flex items-center justify-center shrink-0`}
        >
          <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] sm:text-xs font-semibold text-[#5C6B7F] truncate">
            {mobileLabel ? (
              <>
                <span className="sm:hidden">{mobileLabel}</span>
                <span className="hidden sm:inline">{label}</span>
              </>
            ) : (
              label
            )}
          </p>
          <p className="mt-0.5 text-xl sm:text-2xl font-extrabold text-[#0B1C39] tracking-tight">
            {value}
          </p>
        </div>
      </div>

      <span className="hidden sm:inline-flex w-7 h-7 rounded-full bg-[#F4F7FC] group-hover:bg-[#0D5EF4] text-[#5C6B7F] group-hover:text-white items-center justify-center transition-colors shrink-0">
        <ArrowRight className="w-3.5 h-3.5" />
      </span>
    </Link>
  );
}
