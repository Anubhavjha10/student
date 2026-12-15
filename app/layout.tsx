import type { Metadata, Viewport } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import { PlatformProvider } from "@/lib/context/PlatformContext";
import { PwaProvider } from "@/components/pwa/PwaContext";
import PwaInstallInstructionsModal from "@/components/pwa/PwaInstallInstructionsModal";
import SiteShell from "@/components/layout/SiteShell";
import { STUDENT_PORTAL_URL } from "@/lib/config/portal-config";

function resolveMetadataBase(): URL {
  try {
    return new URL(STUDENT_PORTAL_URL);
  } catch {
    return new URL("https://students.dualedgecareers.com");
  }
}

export const viewport: Viewport = {
  themeColor: "#031229",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: "DualEdge Careers Student Portal | Zero Missed Opportunities",
    template: "%s | DualEdge Careers Student Portal",
  },
  description:
    "Access your DualEdge Careers Student Dashboard, admission profiling applications, enrolled courses, online mock test series, and performance reports.",
  keywords: [
    "DualEdge Careers Student Portal",
    "JEE Mock Tests",
    "NEET Mock Tests",
    "Student Admission Tracking",
    "Technical Certifications",
  ],
  applicationName: "DualEdge Careers",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "DualEdge",
  },
};

const SPLASH_PREPAINT_SCRIPT = `
(function(){
  try {
    if (window.sessionStorage.getItem('dualedge_portal_splash_seen_v1') === '1') {
      document.documentElement.dataset.decSplash = 'done';
    } else {
      document.documentElement.dataset.decSplash = 'active';
      window.setTimeout(function(){
        if (document.documentElement.dataset.decSplash === 'active') {
          document.documentElement.dataset.decSplash = 'done';
        }
      }, 4500);
    }
  } catch (e) {
    document.documentElement.dataset.decSplash = 'done';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/DEC-logo.png" />
        <script dangerouslySetInnerHTML={{ __html: SPLASH_PREPAINT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-[#0B1C39] antialiased">
        <noscript>
          <style>{`[data-sr-reveal]{opacity:1 !important;transform:none !important;}`}</style>
        </noscript>
        <PlatformProvider>
          <PwaProvider>
            <SiteShell>{children}</SiteShell>
            <PwaInstallInstructionsModal />
          </PwaProvider>
        </PlatformProvider>
      </body>
    </html>
  );
}
