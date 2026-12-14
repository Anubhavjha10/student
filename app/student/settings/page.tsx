"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LogOut, Save, ShieldCheck } from "lucide-react";
import StudentShell from "@/components/student/StudentShell";
import ChangePasswordCard from "@/components/auth/ChangePasswordCard";
import { usePlatform } from "@/lib/context/PlatformContext";

export default function StudentSettingsPage() {
  const router = useRouter();
  const { currentUser, studentProfile, logout } = usePlatform();
  const [whatsappAlerts, setWhatsappAlerts] = useState(true);
  const [examReminders, setExamReminders] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <StudentShell
      title="Settings"
      subtitle="Manage alert preferences, security settings, and your Student Portal session."
    >
      <div className="max-w-3xl space-y-6">
        {saved && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="w-5 h-5" />
            <span>Notification preferences updated for this session.</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200/85 p-6 shadow-[0_10px_28px_rgba(11,28,57,0.05)] space-y-4">
          <h2 className="text-base font-extrabold text-[#0B1C39] pb-3 border-b border-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0D5EF4]" />
            <span>Account &amp; Security</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-[#F4F8FF] border border-slate-200/70 p-3.5">
              <span className="text-xs text-[#5C6B7F] block">Account Role</span>
              <span className="font-bold text-[#0B1C39] capitalize mt-0.5 block">
                {currentUser ? currentUser.role : "Not Signed In"}
              </span>
            </div>
            <div className="rounded-xl bg-[#F4F8FF] border border-slate-200/70 p-3.5">
              <span className="text-xs text-[#5C6B7F] block">
                Registered Email
              </span>
              <span className="font-bold text-[#0B1C39] mt-0.5 block truncate">
                {currentUser?.email ?? studentProfile.email}
              </span>
            </div>
          </div>
        </div>

        <ChangePasswordCard />

        <div className="bg-white rounded-2xl border border-slate-200/85 p-6 shadow-[0_10px_28px_rgba(11,28,57,0.05)] space-y-4">
          <h2 className="text-base font-extrabold text-[#0B1C39] pb-3 border-b border-slate-100">
            Alert Preferences
          </h2>

          <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-[#0B1C39]">
                WhatsApp Admission &amp; Counseling Alerts
              </p>
              <p className="text-xs text-[#5C6B7F]">
                Receive form deadlines, correction windows, and counseling round
                notifications.
              </p>
            </div>
            <input
              type="checkbox"
              checked={whatsappAlerts}
              onChange={(e) => setWhatsappAlerts(e.target.checked)}
              className="w-5 h-5 accent-[#0D5EF4]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-[#0B1C39]">
                Mock Test &amp; Result Updates
              </p>
              <p className="text-xs text-[#5C6B7F]">
                Notify when new free or series test papers are published.
              </p>
            </div>
            <input
              type="checkbox"
              checked={examReminders}
              onChange={(e) => setExamReminders(e.target.checked)}
              className="w-5 h-5 accent-[#0D5EF4]"
            />
          </label>

          <div className="pt-3 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setSaved(true);
                setTimeout(() => setSaved(false), 2500);
              }}
              className="inline-flex items-center gap-2 bg-[#0D5EF4] hover:bg-[#0A4BD0] text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-full transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Preferences</span>
            </button>
          </div>
        </div>

        {/* Session Logout Card */}
        <div className="bg-white rounded-2xl border border-rose-200/70 p-6 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold text-[#0B1C39]">
              Sign Out of Student Portal
            </h2>
            <p className="text-xs text-[#5C6B7F] mt-0.5">
              Securely end your current portal session on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs sm:text-sm font-bold px-5 py-2.5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </StudentShell>
  );
}
