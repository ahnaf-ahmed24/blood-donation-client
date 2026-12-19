"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FiDroplet,
  FiFolder,
  FiHeart,
  FiHome,
  FiLogOut,
  FiMenu,
  FiPlusCircle,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import Logo from "@/components/Logo";
import PageLoader from "@/components/PageLoader";
import ProfileError from "@/components/ProfileError";
import Avatar from "@/components/Avatar";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number | string; "aria-hidden"?: boolean }>;
  /** Roles that should see the item (undefined = every signed-in role). */
  roles?: Role[];
}

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: FiHome },
  { href: "/dashboard/profile", label: "My Profile", icon: FiUser },
  {
    href: "/dashboard/my-donation-requests",
    label: "My Donation Requests",
    icon: FiFolder,
  },
  {
    href: "/dashboard/create-donation-request",
    label: "Create Request",
    icon: FiPlusCircle,
  },
  { href: "/dashboard/all-users", label: "All Users", icon: FiUsers, roles: ["admin"] },
  {
    href: "/dashboard/all-blood-donation-request",
    label: "All Blood Requests",
    icon: FiDroplet,
    roles: ["admin", "volunteer"],
  },
  { href: "/funding", label: "Funding", icon: FiHeart },
];

/**
 * Dashboard shell – sidebar only, no top navbar (as required by the brief).
 * Collapses into an off-canvas drawer below `lg`.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { profile, profileLoading, profileError, isLoading, isAuthenticated, signOut, refreshProfile } =
    useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // The drawer is closed by the events that make it irrelevant — a nav link,
  // the backdrop or the close button — rather than by an effect on `pathname`.

  // AuthContext already waits for BetterAuth, so a reload of any private
  // dashboard route keeps the user on that route (no premature redirect).
  if (isLoading || !isAuthenticated) {
    return <PageLoader label="Checking your session…" />;
  }

  if (profileLoading) {
    return <PageLoader label="Loading your dashboard…" />;
  }

  // Signed in but the profile request failed after its retries: show a
  // recoverable error rather than spinning forever.
  if (!profile) {
    return (
      <ProfileError
        message={profileError ?? "We could not load your profile."}
        onRetry={() => void refreshProfile()}
        onSignOut={() => void handleSignOut()}
      />
    );
  }

  const items = NAV.filter(
    (item) => !item.roles || item.roles.includes(profile.role)
  );

  async function handleSignOut() {
    try {
      await signOut();
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out – please try again");
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      {/* brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-base-300 px-5 md:h-[4.5rem]">
        <Link href="/" aria-label="LifeLink home">
          <Logo size={30} />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
          className="btn btn-ghost btn-sm btn-square lg:hidden"
        >
          <FiX size={20} aria-hidden />
        </button>
      </div>

      {/* role banner */}
      <div className="border-b border-base-300 bg-base-200/60 px-5 py-4">
        <div className="flex items-center gap-3">
          <Avatar src={profile.avatar} name={profile.name} size={42} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold leading-tight">{profile.name}</p>
            <p className="truncate text-xs text-base-content/55">{profile.email}</p>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="badge badge-primary badge-sm capitalize">
            {profile.role}
          </span>
          <span
            className={`badge badge-sm capitalize ${
              profile.status === "active" ? "badge-success badge-soft" : "badge-error"
            }`}
          >
            {profile.status}
          </span>
          <span className="badge badge-ghost badge-sm">{profile.bloodGroup}</span>
        </div>
        {profile.status === "blocked" && (
          <p className="mt-2 rounded-lg bg-error/10 px-2.5 py-1.5 text-[0.7rem] font-medium leading-snug text-error">
            Your account is blocked. You can view your dashboard but cannot create
            or confirm donation requests.
          </p>
        )}
      </div>

      {/* nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Dashboard">
        <ul className="space-y-1">
          {items.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-content shadow-soft"
                      : "text-base-content/75 hover:bg-base-200 hover:text-base-content"
                  }`}
                >
                  <Icon size={18} aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* footer */}
      <div className="shrink-0 space-y-1 border-t border-base-300 p-3">
        <ThemeToggle
          showLabel
          className="h-10 w-full justify-start rounded-xl px-3.5 text-base-content/75 hover:bg-base-200 hover:text-base-content"
        />
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-error transition-colors hover:bg-error/10"
        >
          <FiLogOut size={18} aria-hidden /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-base-200/40">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-base-300 bg-base-100 lg:block">
        {sidebar}
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-base-300 bg-base-100 px-4 lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            className="btn btn-ghost btn-sm btn-square"
          >
            <FiMenu size={20} aria-hidden />
          </button>
          <Logo size={28} withWordmark={false} />
          <span className="text-sm font-bold">Dashboard</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <span className="badge badge-primary badge-sm capitalize">{profile.role}</span>
        </div>
      </header>

      {/* mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 left-0 w-[17rem] max-w-[85vw] border-r border-base-300 bg-base-100 shadow-lift">
            {sidebar}
          </div>
        </div>
      )}

      {/* content */}
      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 md:py-8 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
