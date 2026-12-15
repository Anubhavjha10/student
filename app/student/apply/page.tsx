"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import StudentShell from "@/components/student/StudentShell";
import AdmissionProfilingForm, {
  type AdmissionProfileData,
} from "@/components/forms/AdmissionProfilingForm";
import { usePlatform } from "@/lib/context/PlatformContext";
import {
  createOrderApi,
  createRazorpayOrderApi,
  getFormFeeApi,
  getRazorpayKeyApi,
  verifyRazorpayPaymentApi,
} from "@/lib/services/platform-api";

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function StudentApplyPage() {
  const {
    currentUser,
    studentProfile,
    applicationServices,
    submitStudentApplicationToBackend,
    refreshStudentOrders,
  } = usePlatform();
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [baseFormFee, setBaseFormFee] = useState<number>(0);
  const [feeLoading, setFeeLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    getFormFeeApi()
      .then((res) => {
        if (active && typeof res?.admissionFormFee === "number") {
          setBaseFormFee(Math.max(0, res.admissionFormFee));
        }
      })
      .catch(() => {
        // Fallback to ₹0 if form-fee endpoint is not configured yet
      })
      .finally(() => {
        if (active) setFeeLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedService = applicationServices.find(
    (svc) => svc.id === selectedServiceId
  );
  const effectiveFee = selectedService
    ? Math.max(0, Number(selectedService.baseFee) || 0)
    : baseFormFee;

  const submitLabel = feeLoading
    ? "Submit Application"
    : effectiveFee > 0
      ? `Pay ₹${effectiveFee.toLocaleString("en-IN")} & Submit Application`
      : "Submit Application";

  const prefillData: Partial<AdmissionProfileData> = {
    studentName: studentProfile.fullName,
    dateOfBirth: studentProfile.dateOfBirth,
    gender: studentProfile.gender,
    category: studentProfile.category,
    studentWhatsApp: studentProfile.whatsapp,
    parentPhone: studentProfile.parentPhone,
    parentName: studentProfile.parentName,
    domicileState: studentProfile.domicileState,
    cityAndAddress: studentProfile.cityAndAddress,
    academicStatus: studentProfile.academicStatus,
    board: studentProfile.board,
    schoolName: studentProfile.schoolName,
    tenthPercentage: studentProfile.tenthPercentage,
    twelfthPercentage: studentProfile.twelfthPercentage,
    physicsMarks: studentProfile.physicsMarks,
    chemistryMarks: studentProfile.chemistryMarks,
    mathematicsMarks: studentProfile.mathematicsMarks,
    biologyMarks: studentProfile.biologyMarks,
    stream: studentProfile.stream,
  };

  const processRazorpayPayment = async (
    amountInRupees: number,
    data: AdmissionProfileData
  ): Promise<{
    backendOrderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }> => {
    if (!currentUser?.id) {
      throw new Error("Please sign in again before completing payment.");
    }

    const scriptLoaded = await loadRazorpayScript();
    const RazorpayCtor = window.Razorpay;
    if (!scriptLoaded || !RazorpayCtor) {
      throw new Error(
        "Failed to load Razorpay payment gateway. Please check your connection and try again."
      );
    }

    const createdBackendOrder = await createOrderApi({
      userId: currentUser.id,
      discountAmount: 0,
      items: [
        {
          itemType: "application_fee",
          itemId: selectedService?.id || currentUser.id,
          title: selectedService
            ? `Admission Application — ${selectedService.name}`
            : "Admission Form Fee",
          price: amountInRupees,
        },
      ],
    });

    const backendOrderId = createdBackendOrder?.id;
    if (!backendOrderId) {
      throw new Error("Server did not return a valid order ID.");
    }

    const keyRes = await getRazorpayKeyApi();
    const orderRes = await createRazorpayOrderApi({
      amount: Math.round(amountInRupees * 100),
      currency: "INR",
      receipt: `app_${Date.now()}`,
      orderId: backendOrderId,
      formType: "ADMISSION_FORM",
    });

    const keyId = orderRes.key_id || keyRes.key_id;

    return new Promise((resolve, reject) => {
      let settled = false;
      const rzp = new RazorpayCtor({
        key: keyId,
        amount: orderRes.amount,
        currency: orderRes.currency,
        name: "Dual Edge Careers",
        description: selectedService
          ? `Admission Application — ${selectedService.name}`
          : "Admission Application Fee",
        order_id: orderRes.order_id,
        prefill: {
          name:
            data.studentName ||
            currentUser?.fullName ||
            studentProfile.fullName ||
            undefined,
          email: currentUser?.email || studentProfile.email || undefined,
          contact:
            data.studentWhatsApp ||
            currentUser?.mobile ||
            studentProfile.mobile ||
            undefined,
        },
        theme: {
          color: "#0D5EF4",
        },
        modal: {
          ondismiss: () => {
            if (!settled) {
              settled = true;
              reject(
                new Error(
                  "Payment was cancelled. Your form data has been preserved — you can try again."
                )
              );
            }
          },
        },
        handler: async (paymentResponse: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await verifyRazorpayPaymentApi({
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
              orderId: backendOrderId,
            });
            if (!verifyRes.verified) {
              throw new Error(
                verifyRes.message || "Payment signature verification failed."
              );
            }
            settled = true;
            resolve({
              backendOrderId,
              razorpayOrderId: verifyRes.razorpay_order_id,
              razorpayPaymentId: verifyRes.razorpay_payment_id,
              razorpaySignature: paymentResponse.razorpay_signature,
            });
          } catch (err) {
            settled = true;
            reject(
              err instanceof Error
                ? err
                : new Error("Payment verification failed. Please try again.")
            );
          }
        },
      });

      rzp.on("payment.failed", (resp: unknown) => {
        if (!settled) {
          settled = true;
          const desc =
            (resp as { error?: { description?: string } })?.error
              ?.description || "Payment failed. Please try again.";
          reject(new Error(desc));
        }
      });

      rzp.open();
    });
  };

  const handleStudentSubmit = async (data: AdmissionProfileData) => {
    let paymentIds:
      | {
          backendOrderId: string;
          razorpayOrderId: string;
          razorpayPaymentId: string;
          razorpaySignature: string;
        }
      | undefined;

    if (effectiveFee > 0) {
      paymentIds = await processRazorpayPayment(effectiveFee, data);
    }

    const targetExams = [...data.engineeringExams, ...data.medicalExams];
    const ref = await submitStudentApplicationToBackend({
      applicationServiceId: selectedServiceId || undefined,
      examSession: targetExams[0],
      stream: data.stream,
      targetExams,
      packages: data.admissionPackages,
      certifications: data.technicalCertifications,
      targetSegment: data.targetSegment,
      annualFeeBudget: data.annualFeeBudget,
      notes: `10th: ${data.tenthPercentage}% | 12th: ${data.twelfthPercentage || "Appearing"} | Domicile: ${data.domicileState}`,
      ...(paymentIds
        ? {
            razorpayOrderId: paymentIds.razorpayOrderId,
            razorpayPaymentId: paymentIds.razorpayPaymentId,
            razorpaySignature: paymentIds.razorpaySignature,
          }
        : {}),
    });

    if (paymentIds?.backendOrderId) {
      await refreshStudentOrders(paymentIds.backendOrderId);
    }

    return ref;
  };

  return (
    <StudentShell
      title="Apply for Admission"
      subtitle="Prefilled from your Student Profile — submit a new counseling application and receive a reference number."
      headerAction={
        <Link
          href="/student/applications"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 px-4 py-2 text-xs font-bold text-white transition-colors"
        >
          <span>View Tracked Applications →</span>
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="rounded-2xl bg-[#EBF3FF] border border-[#CFE3FF] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#0B1C39]">
          <span>
            Fields have been prefilled from{" "}
            <strong>{studentProfile.fullName || "your"}</strong> profile.
            {effectiveFee > 0 ? (
              <>
                {" "}
                Application fee:{" "}
                <strong>₹{effectiveFee.toLocaleString("en-IN")}</strong>{" "}
                (payable via Razorpay before submission).
              </>
            ) : (
              <>
                {" "}
                Submitting will generate a tracking reference number in{" "}
                <strong>Admission Applications</strong>.
              </>
            )}
          </span>
          <Link
            href="/student/applications"
            className="font-bold text-[#0D5EF4] hover:underline"
          >
            View Tracked Applications →
          </Link>
        </div>

        {applicationServices.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C6B7F] mb-2">
              Optional Application Service Track
            </label>
            <select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="w-full rounded-xl bg-[#F3F6FA] border border-slate-200 px-4 py-2.5 text-sm text-[#0B1C39]"
            >
              <option value="">
                General Counseling Intake (Submit as Tracked Inquiry)
              </option>
              {applicationServices.map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.name} (₹{Number(svc.baseFee).toLocaleString("en-IN")})
                </option>
              ))}
            </select>
          </div>
        )}

        <AdmissionProfilingForm
          prefillData={prefillData}
          submitLabel={submitLabel}
          onSubmitSuccess={handleStudentSubmit}
        />
      </div>
    </StudentShell>
  );
}
