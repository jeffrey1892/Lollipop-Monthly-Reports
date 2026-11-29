import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { LiveBoard } from "./LiveBoard";

// Live is the facilitator's screen (and projector backup). Members don't need the app during the session,
// so they're sent to My Need instead.
export default async function LivePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ display?: string }> }) {
  const { slug } = await params;
  const { display } = await searchParams;
  const viewer = await getViewer(slug);
  if (!viewer?.isAdmin) redirect(viewer?.isAdminEmail ? `/e/${slug}/admin` : `/e/${slug}/me`);
  return <LiveBoard projector={display === "projector"} />;
}
