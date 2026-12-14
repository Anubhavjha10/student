import { redirect } from "next/navigation";
import { mainSiteHref } from "@/lib/config/portal-config";

export default function CoursesRedirectPage() {
  redirect(mainSiteHref("/courses"));
}
