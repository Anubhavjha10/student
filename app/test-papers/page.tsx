import { redirect } from "next/navigation";
import { mainSiteHref } from "@/lib/config/portal-config";

export default function TestPapersRedirectPage() {
  redirect(mainSiteHref("/test-papers"));
}
