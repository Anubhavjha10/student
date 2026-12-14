"use client";

import React, { useState } from "react";
import { Eye, MessageSquarePlus, X } from "lucide-react";
import StudentShell from "@/components/student/StudentShell";
import EmptyState from "@/components/ui/EmptyState";
import { usePlatform } from "@/lib/context/PlatformContext";
import type { Inquiry } from "@/lib/types/platform";

export default function StudentInquiriesPage() {
  const { inquiries, submitEnquiryToBackend } = usePlatform();
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [appType, setAppType] = useState<
    "Engineering" | "Medical" | "Technical" | "General"
  >("Engineering");
  const [selectedCourse, setSelectedCourse] = useState(
    "JEE Main Strategic Preparation & Rank Booster"
  );
  const [message, setMessage] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse.trim() || !message.trim()) return;
    setSubmitError("");
    setSubmitting(true);
    try {
      await submitEnquiryToBackend({
        applicationType: appType,
        selectedCourse,
        message,
        source: "STUDENT_PORTAL",
      });
      setMessage("");
      setShowCreateModal(false);
      setSubmitSuccess("Inquiry submitted! A confirmation email has been sent.");
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit inquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StudentShell
      title="My Inquiries"
      subtitle="Track every admission and course inquiry along with assigned counselors and status updates."
      headerAction={
        <button
          type="button"
          onClick={() => {
            setSubmitSuccess("");
            setShowCreateModal(true);
          }}
          className="inline-flex items-center gap-2 bg-[#0D5EF4] hover:bg-[#0A4BD0] text-white text-xs font-bold px-4 py-2 rounded-full shadow transition-colors"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>New Admission Inquiry</span>
        </button>
      }
    >
      <div className="space-y-6">
        {submitSuccess && (
          <div
            role="status"
            className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs sm:text-sm font-medium text-emerald-800"
          >
            {submitSuccess}
          </div>
        )}

        {inquiries.length === 0 ? (
          <EmptyState
            icon={MessageSquarePlus}
            title="No inquiries submitted yet"
            description="Submit an admission, course, or certification inquiry and our counselors will follow up with you."
            action={{
              label: "New Admission Inquiry",
              onClick: () => setShowCreateModal(true),
            }}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/85 shadow-[0_10px_28px_rgba(11,28,57,0.05)] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#0B1C39]">
                Submitted Inquiries ({inquiries.length})
              </h2>
            </div>

            {/* Mobile Stacked Cards (< md) */}
            <div className="md:hidden divide-y divide-slate-100">
              {inquiries.map((inq) => (
                <div key={inq.id} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#0D5EF4]">
                      {inq.id}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EFF7FF] text-[#0D5EF4]">
                      {inq.currentStatus}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#0B1C39]">
                    {inq.applicationType} — {inq.selectedCourse}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-[#5C6B7F]">
                    <span>Counselor: {inq.assignedCounselor}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedInquiry(inq)}
                      className="inline-flex items-center gap-1 font-bold text-[#0D5EF4]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-[#FAFCFF] border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-[#5C6B7F]">
                  <tr>
                    <th className="py-3.5 px-5">Inquiry ID</th>
                    <th className="py-3.5 px-5">Application Type</th>
                    <th className="py-3.5 px-5">Selected Course</th>
                    <th className="py-3.5 px-5">Submission Date</th>
                    <th className="py-3.5 px-5">Current Status</th>
                    <th className="py-3.5 px-5">Assigned Counselor</th>
                    <th className="py-3.5 px-5">Last Updated</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-[#FAFCFF]">
                      <td className="py-4 px-5 font-bold text-[#0D5EF4] whitespace-nowrap">
                        {inq.id}
                      </td>
                      <td className="py-4 px-5 font-semibold text-[#0B1C39]">
                        {inq.applicationType}
                      </td>
                      <td className="py-4 px-5 text-[#5C6B7F] max-w-xs truncate">
                        {inq.selectedCourse}
                      </td>
                      <td className="py-4 px-5 text-[#5C6B7F] whitespace-nowrap">
                        {inq.submissionDate}
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-[#EFF7FF] text-[#0D5EF4]">
                          {inq.currentStatus}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-[#0B1C39]">
                        {inq.assignedCounselor}
                      </td>
                      <td className="py-4 px-5 text-[#5C6B7F] whitespace-nowrap">
                        {inq.lastUpdated}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedInquiry(inq)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0D5EF4] hover:underline"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <div
          className="fixed inset-0 z-50 bg-[#020C1E]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedInquiry(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-[#0D5EF4]">
                  {selectedInquiry.id}
                </span>
                <h3 className="text-lg font-extrabold text-[#0B1C39]">
                  {selectedInquiry.applicationType} Inquiry Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                aria-label="Close inquiry details"
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#0B1C39]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <p>
                <strong className="text-[#5C6B7F]">Course / Track:</strong>{" "}
                {selectedInquiry.selectedCourse}
              </p>
              <p>
                <strong className="text-[#5C6B7F]">Status:</strong>{" "}
                <span className="font-bold text-[#0D5EF4]">
                  {selectedInquiry.currentStatus}
                </span>
              </p>
              <p>
                <strong className="text-[#5C6B7F]">Assigned Counselor:</strong>{" "}
                {selectedInquiry.assignedCounselor}
              </p>
              <p>
                <strong className="text-[#5C6B7F]">Submitted:</strong>{" "}
                {selectedInquiry.submissionDate} |{" "}
                <strong className="text-[#5C6B7F]">Updated:</strong>{" "}
                {selectedInquiry.lastUpdated}
              </p>
              <div className="rounded-xl bg-[#FAFCFF] border border-slate-200 p-3.5">
                <span className="text-xs font-bold text-[#5C6B7F] block mb-1">
                  Inquiry Message
                </span>
                <p className="text-[#0B1C39]">{selectedInquiry.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Inquiry Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 bg-[#020C1E]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-[#0B1C39]">
                Submit New Admission Inquiry
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#0B1C39]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C6B7F] mb-1">
                Application Type
              </label>
              <select
                value={appType}
                onChange={(e) =>
                  setAppType(
                    e.target.value as
                      | "Engineering"
                      | "Medical"
                      | "Technical"
                      | "General"
                  )
                }
                className="w-full rounded-xl bg-[#F4F8FF] border border-slate-200 px-3.5 py-2.5 text-sm"
              >
                <option value="Engineering">Engineering</option>
                <option value="Medical">Medical</option>
                <option value="Technical">Technical</option>
                <option value="General">General</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C6B7F] mb-1">
                Selected Course / Service
              </label>
              <input
                type="text"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                required
                className="w-full rounded-xl bg-[#F4F8FF] border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C6B7F] mb-1">
                Message / Question
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                placeholder="Describe your counseling or course question..."
                className="w-full rounded-xl bg-[#F4F8FF] border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>

            {submitError && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {submitError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-5 py-2.5 rounded-full bg-slate-100 text-xs font-bold text-[#0B1C39]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-full bg-[#0D5EF4] disabled:opacity-60 text-white text-xs font-bold"
              >
                {submitting ? "Submitting..." : "Submit Inquiry"}
              </button>
            </div>
          </form>
        </div>
      )}
    </StudentShell>
  );
}
