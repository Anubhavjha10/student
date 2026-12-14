import React from "react";
import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  message?: string;
  compact?: boolean;
}

export default function LoadingState({
  message = "Loading student workspace...",
  compact = false,
}: LoadingStateProps) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-[0_8px_28px_rgba(11,28,57,0.04)] text-center flex flex-col items-center justify-center gap-3 ${
        compact ? "p-8" : "p-12 sm:p-14"
      }`}
    >
      <div className="w-11 h-11 rounded-2xl bg-[#EFF7FF] text-[#0D5EF4] flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
      <p className="text-xs sm:text-sm font-semibold text-[#5C6B7F]">
        {message}
      </p>
    </div>
  );
}
