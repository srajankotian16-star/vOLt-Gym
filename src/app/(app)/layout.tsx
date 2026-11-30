import Link from "next/link";
import { redirect } from "next/navigation";
import { signOutAction } from "@/app/actions/auth";
import { auth } from "@/auth";
import { MobileNav, SidebarNav } from "@/components/app-nav";
import { LogOutIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { Avatar } from "@/components/ui";
import { getUserById } from "@/lib/queries";

export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const user = getUserById(userId);
  if (!user) redirect("/login");

  const displayName = user.name ?? "Member";

  return (
    <div className="min-h-screen bg-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-coal/60 px-4 py-6 lg:flex">
        <div className="px-2">
          <Logo href="/dashboard" />
        </div>

        <SidebarNav />

        <div className="mt-auto space-y-4">
          <div className="rounded-2xl border border-line bg-panel/60 p-3">
            <Link
              href="/settings"
              className="flex items-center gap-3 rounded-xl p-1 transition hover:bg-white/[0.03]"
            >
              <Avatar name={user.name} image={user.image} className="h-9 w-9 text-[11px]" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-white">{displayName}</span>
                <span className="block truncate text-[11px] text-smoke">{user.email}</span>
              </span>
            </Link>
            <form action={signOutAction} className="mt-3">
              <button
                type="submit"
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-smoke transition hover:bg-white/[0.04] hover:text-white"
              >
                Sign out
                <LogOutIcon className="h-4 w-4" />
              </button>
            </form>
          </div>
          <p className="px-2 text-[10px] uppercase tracking-[0.18em] text-smoke/50">
            Member portal · v1.0
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-ink/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo href="/dashboard" />
        <div className="flex items-center gap-2">
          <Link
            href="/workouts/new"
            className="btn btn-primary px-3.5 py-2 text-xs"
            aria-label="Log a workout"
          >
            + Log
          </Link>
          <Link href="/settings" aria-label="Account settings">
            <Avatar name={user.name} image={user.image} className="h-8 w-8 text-[10px]" />
          </Link>
        </div>
      </header>

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
          {children}
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
