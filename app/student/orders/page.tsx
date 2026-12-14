"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Receipt } from "lucide-react";
import StudentShell from "@/components/student/StudentShell";
import EmptyState from "@/components/ui/EmptyState";
import { usePlatform } from "@/lib/context/PlatformContext";
import type { OrderStatus } from "@/lib/types/platform";

const STATUS_BADGE: Record<OrderStatus, string> = {
  Pending: "bg-amber-100 text-amber-900",
  "Payment Successful": "bg-emerald-100 text-emerald-800",
  Failed: "bg-rose-100 text-rose-800",
  Refunded: "bg-slate-200 text-slate-700",
};

export default function StudentOrdersPage() {
  const { orders } = usePlatform();

  return (
    <StudentShell
      title="Orders & Receipts"
      subtitle="View your checkout history, payment verification statuses, and purchased items."
      headerAction={
        <Link
          href="/checkout"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0D5EF4] hover:bg-[#0A4BD0] px-4 py-2 text-xs font-bold text-white shadow transition-colors"
        >
          <span>Go to Cart / Checkout</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/85 shadow-[0_10px_28px_rgba(11,28,57,0.05)] overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#0B1C39] flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#0D5EF4]" />
              <span>Order History ({orders.length})</span>
            </h2>
            <Link
              href="/checkout"
              className="text-xs font-bold text-[#0D5EF4] hover:underline"
            >
              Checkout →
            </Link>
          </div>

          {orders.length === 0 ? (
            <EmptyState
              compact
              icon={Receipt}
              title="No orders placed yet"
              description="Your course enrollments and test paper purchases will appear here after checkout."
              action={{ label: "Browse Courses", href: "/student/courses" }}
              className="border-0 rounded-none"
            />
          ) : (
            <>
              {/* Mobile Order Cards (< md) */}
              <div className="md:hidden divide-y divide-slate-100">
                {orders.map((ord) => (
                  <div key={ord.id} className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0D5EF4]">
                        {ord.id}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          STATUS_BADGE[ord.status]
                        }`}
                      >
                        {ord.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#0B1C39]">
                      {ord.items.map((i) => i.title).join(", ")}
                    </p>
                    <div className="flex items-center justify-between text-xs text-[#5C6B7F]">
                      <span>{ord.createdAt}</span>
                      <span className="text-sm font-extrabold text-[#0B1C39]">
                        ₹{ord.totalAmount.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-[#5C6B7F]">
                      Verification:{" "}
                      {ord.payment.verifiedByBackend
                        ? "Verified"
                        : "Pending Verification"}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table (>= md) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="bg-[#FAFCFF] border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-[#5C6B7F]">
                    <tr>
                      <th className="py-3.5 px-5">Order ID</th>
                      <th className="py-3.5 px-5">Items</th>
                      <th className="py-3.5 px-5">Date</th>
                      <th className="py-3.5 px-5">Amount</th>
                      <th className="py-3.5 px-5">Order Status</th>
                      <th className="py-3.5 px-5">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#FAFCFF]">
                        <td className="py-4 px-5 font-bold text-[#0D5EF4] whitespace-nowrap">
                          {ord.id}
                        </td>
                        <td className="py-4 px-5 text-[#0B1C39]">
                          {ord.items.map((i) => i.title).join(", ")}
                        </td>
                        <td className="py-4 px-5 text-[#5C6B7F] whitespace-nowrap">
                          {ord.createdAt}
                        </td>
                        <td className="py-4 px-5 font-extrabold text-[#0B1C39]">
                          ₹{ord.totalAmount.toLocaleString("en-IN")}
                        </td>
                        <td className="py-4 px-5 whitespace-nowrap">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                              STATUS_BADGE[ord.status]
                            }`}
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-xs text-[#5C6B7F]">
                          {ord.payment.verifiedByBackend
                            ? "Verified"
                            : "Pending Verification"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </StudentShell>
  );
}
