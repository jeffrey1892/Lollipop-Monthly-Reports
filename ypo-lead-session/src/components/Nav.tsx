"use client";
// Navigation for every signed-in page.
// - Laptops: tabs across the top, with Help and Sign out on the right.
// - Phones: a slim top bar (Help, Sign out) and a fixed tab bar at the bottom of the screen, like most apps.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/lib/client/api";
import { useEvent } from "./EventProvider";
import { HowItWorksButton } from "./Walkthrough";

const ICONS: Record<string, string> = { Live: "🎤", Index: "📇", "My Need": "✍️", Admin: "⚙️" };

export function Nav() {
  const { snap, offline, pending } = useEvent();
  const path = usePathname();
  const slug = snap.event.slug;
  // Members: My Need (home) and Index. Facilitators also get Admin and Live (the session screen / projector backup).
  const tabs = [
    ...(snap.viewer.isAdminEmail ? [{ href: `/e/${slug}/admin`, label: "Admin" }] : []),
    ...(snap.viewer.isAdmin ? [{ href: `/e/${slug}/live`, label: "Live" }] : []),
    { href: `/e/${slug}/me`, label: "My Need" },
    { href: `/e/${slug}/needs`, label: "Index" },
  ];
  const isActive = (href: string) => path === href || path.startsWith(`${href}/`) || (href.endsWith("/admin") && path.endsWith("/qr"));

  async function signOut() {
    const r = await api<{ next: string }>(`/api/e/${slug}/auth/logout`, {});
    window.location.href = r.next;
  }

  return (
    <>
      <div className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
        {(offline || pending > 0) && (
          <div role="status" className="bg-amber-100 px-4 py-1.5 text-center text-sm text-amber-900">
            {offline ? "You're offline. " : ""}
            {pending > 0 ? `${pending} change${pending === 1 ? "" : "s"} will save when you reconnect.` : "Changes will save when you reconnect."}
          </div>
        )}
        <nav className="mx-auto flex max-w-5xl items-center gap-1 px-2" aria-label="Main">
          {/* Top tabs: laptops and tablets only */}
          <div className="hidden items-center gap-1 sm:flex">
            {tabs.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={isActive(t.href) ? "page" : undefined}
                className={`flex min-h-12 items-center whitespace-nowrap border-b-2 px-3 font-semibold ${isActive(t.href) ? "border-crimson text-crimson" : "border-transparent text-gray-600 hover:text-gray-900"}`}
              >
                {t.label}
              </Link>
            ))}
          </div>
          <span className="truncate px-2 text-sm text-gray-500 sm:hidden">{snap.viewer.name}</span>
          <div className="ml-auto flex items-center gap-1 pl-2">
            <HowItWorksButton />
            <span className="hidden max-w-40 truncate text-sm text-gray-500 lg:inline">{snap.viewer.name}</span>
            <button type="button" onClick={signOut} className="min-h-11 whitespace-nowrap px-2 text-sm font-medium text-gray-600 hover:text-crimson">
              Sign out
            </button>
          </div>
        </nav>
      </div>

      {/* Bottom tab bar: phones only */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur sm:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        aria-label="Main (phone)"
      >
        <div className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map((t) => {
            const active = isActive(t.href);
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${active ? "text-crimson" : "text-gray-600"}`}
              >
                <span aria-hidden className="text-lg leading-none">
                  {ICONS[t.label]}
                </span>
                {t.label}
                <span className={`mt-0.5 h-0.5 w-6 rounded-full ${active ? "bg-crimson" : "bg-transparent"}`} />
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
