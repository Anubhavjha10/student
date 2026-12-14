import type { LucideIcon } from "lucide-react";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  ClipboardList,
  FileCheck2,
  FileQuestion,
  GraduationCap,
  Home,
  LayoutDashboard,
  MessageSquare,
  PlayCircle,
  Receipt,
  Settings,
  User,
} from "lucide-react";

export interface PortalNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  matchPrefixes?: string[];
}

export const DESKTOP_PRIMARY_NAV: PortalNavItem[] = [
  {
    label: "Dashboard",
    href: "/student/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Test Papers",
    href: "/student/test-papers",
    icon: FileQuestion,
  },
  {
    label: "My Tests",
    href: "/student/my-tests",
    icon: PlayCircle,
  },
  {
    label: "Courses",
    href: "/student/courses",
    icon: BookOpen,
  },
  {
    label: "Results",
    href: "/student/results",
    icon: BarChart3,
  },
  {
    label: "Admissions",
    href: "/student/applications",
    icon: GraduationCap,
    matchPrefixes: ["/student/applications", "/student/apply"],
  },
];

export const MOBILE_BOTTOM_NAV: PortalNavItem[] = [
  {
    label: "Home",
    href: "/student/dashboard",
    icon: Home,
  },
  {
    label: "Tests",
    href: "/student/test-papers",
    icon: FileQuestion,
    matchPrefixes: ["/student/test-papers", "/student/my-tests"],
  },
  {
    label: "Courses",
    href: "/student/courses",
    icon: BookOpen,
  },
  {
    label: "Results",
    href: "/student/results",
    icon: Award,
  },
];

export interface MoreNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  isExternal?: boolean;
}

export const PORTAL_MORE_ITEMS: MoreNavItem[] = [
  {
    label: "My Profile",
    href: "/student/profile",
    icon: User,
    description: "Personal, guardian & academic details",
  },
  {
    label: "Admission Applications",
    href: "/student/applications",
    icon: ClipboardList,
    description: "Track counseling progress & timelines",
  },
  {
    label: "Apply for Admission",
    href: "/student/apply",
    icon: FileCheck2,
    description: "Submit admission profiling form",
  },
  {
    label: "My Inquiries",
    href: "/student/inquiries",
    icon: MessageSquare,
    description: "Counselor questions & follow-ups",
  },
  {
    label: "My Purchased Tests",
    href: "/student/my-tests",
    icon: PlayCircle,
    description: "Unlocked & free mock examinations",
  },
  {
    label: "Orders & Receipts",
    href: "/student/orders",
    icon: Receipt,
    description: "Payments, receipts & status",
  },
  {
    label: "Certificates",
    href: "/student/certificates",
    icon: Award,
    description: "Technical track completion records",
  },
  {
    label: "Notifications",
    href: "/student/notifications",
    icon: Bell,
    description: "Exam & admission deadline alerts",
  },
  {
    label: "Settings",
    href: "/student/settings",
    icon: Settings,
    description: "Password & alert preferences",
  },
];

export interface SearchableRoute {
  label: string;
  category: string;
  href: string;
  keywords: string[];
}

export const PORTAL_SEARCH_ROUTES: SearchableRoute[] = [
  {
    label: "Student Dashboard",
    category: "Navigation",
    href: "/student/dashboard",
    keywords: ["home", "overview", "stats", "dashboard"],
  },
  {
    label: "Test Papers",
    category: "Mock Tests",
    href: "/student/test-papers",
    keywords: ["jee", "neet", "mock", "papers", "exam", "engineering", "medical"],
  },
  {
    label: "My Purchased & Unlocked Tests",
    category: "Mock Tests",
    href: "/student/my-tests",
    keywords: ["unlocked", "purchased", "attempt", "cbt", "my tests"],
  },
  {
    label: "Courses & Packages",
    category: "Learning",
    href: "/student/courses",
    keywords: ["courses", "packages", "enrolled", "syllabus"],
  },
  {
    label: "My Results & Analytics",
    category: "Performance",
    href: "/student/results",
    keywords: ["results", "score", "accuracy", "analytics", "solutions"],
  },
  {
    label: "My Profile",
    category: "Account",
    href: "/student/profile",
    keywords: ["profile", "academic", "details", "guardian", "address"],
  },
  {
    label: "Admission Applications",
    category: "Admissions",
    href: "/student/applications",
    keywords: ["admissions", "applications", "counselor", "tracking"],
  },
  {
    label: "Apply for Admission",
    category: "Admissions",
    href: "/student/apply",
    keywords: ["apply", "admission", "profiling", "form"],
  },
  {
    label: "My Inquiries",
    category: "Support",
    href: "/student/inquiries",
    keywords: ["inquiries", "questions", "counselor", "help"],
  },
  {
    label: "Orders & Receipts",
    category: "Billing",
    href: "/student/orders",
    keywords: ["orders", "receipts", "payments", "invoices", "razorpay"],
  },
  {
    label: "Certificates",
    category: "Credentials",
    href: "/student/certificates",
    keywords: ["certificates", "technical", "completion"],
  },
  {
    label: "Notifications",
    category: "Alerts",
    href: "/student/notifications",
    keywords: ["notifications", "alerts", "updates", "unread"],
  },
  {
    label: "Settings",
    category: "Account",
    href: "/student/settings",
    keywords: ["settings", "password", "security", "preferences"],
  },
];

export function isNavPathActive(
  pathname: string,
  href: string,
  matchPrefixes?: string[]
): boolean {
  if (matchPrefixes && matchPrefixes.length > 0) {
    return matchPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
  }
  if (href === "/student/dashboard") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
