"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PortalSplashGate from "@/components/splash/PortalSplashGate";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isPortalOrAdmin =
    pathname.startsWith("/student") ||
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/offline" ||
    (pathname.startsWith("/test-papers/") && pathname !== "/test-papers");

  if (isPortalOrAdmin) {
    return (
      <MotionConfig reducedMotion="user">
        <PortalSplashGate />
        <div className="min-h-screen flex flex-col">{children}</div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <PortalSplashGate />
      <div className="min-h-screen flex flex-col bg-white text-[#0B1C39]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
