import { redirect } from "next/navigation";
import { mainSiteHref } from "@/lib/config/portal-config";

export default async function CourseDetailRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(mainSiteHref(`/courses/${slug}`));
}
