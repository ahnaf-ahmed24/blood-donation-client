"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiLogOut, FiMenu, FiX, FiUser } from "react-icons/fi";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { initials } from "@/lib/format";

interface NavLink {
  href: string;
  label: string;
}

const BASE_LINKS: NavLink[] = [
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search", label: "Search Donors" },
];

/**
 * Public navbar.
 * • signed out → logo, donation requests, search, log in
 * • signed in  → logo, donation requests, search, funding, avatar dropdown
 *                (dashboard + logout)
 */
export default function Navbar() {
  const { isAuthenticated, profile, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links: NavLink[] = isAuthenticated
    ? [...BASE_LINKS, { href: "/funding", label: "Funding" }]
    : BASE_LINKS;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  async function handleSignOut() {
    try {
      await signOut();
      toast.success("Signed out successfully");
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out – please try again");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/90 backdrop-blur-md">
      <nav className="container-page flex h-16 items-center justify-between gap-4 md:h-[4.5rem]">
        {/* brand */}
        <Link href="/" className="shrink-0" aria-label="LifeLink home">
          <Logo />
        </Link>

        {/* desktop links */}
        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-primary/10 text-primary"
                    : "text-base-content/75 hover:bg-base-200 hover:text-base-content"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* desktop actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {isAuthenticated ? (
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="flex cursor-pointer items-center gap-2 rounded-full border border-base-300 py-1 pl-1 pr-3 transition-colors hover:border-primary/40 hover:bg-base-200"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-content">
                  {initials(profile?.name)}
                </span>
                <span className="max-w-[9rem] truncate text-sm font-semibold">
                  {profile?.name ?? "Account"}
                </span>
                <span className="text-xs text-base-content/50">▾</span>
              </div>
              <ul
                tabIndex={0}
                className="menu dropdown-content z-50 mt-2 w-56 rounded-box border border-base-300 bg-base-100 p-2 shadow-lift"
              >
                <li className="menu-title px-3 py-2">
                  <span className="truncate font-semibold text-base-content">
                    {profile?.name}
                  </span>
                  <span className="truncate text-xs font-normal normal-case text-base-content/60">
                    {profile?.email}
                  </span>
                </li>
                <li>
                  <Link href="/dashboard" className="justify-between">
                    Dashboard
                    <span className="badge badge-primary badge-sm capitalize">
                      {profile?.role}
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/profile">Profile</Link>
                </li>
                <li className="mt-1 border-t border-base-200 pt-1">
                  <button onClick={handleSignOut} className="text-error">
                    <FiLogOut aria-hidden /> Log out
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm px-5">
              Log in
            </Link>
          )}
        </div>

        {/* mobile trigger */}
        <button
          type="button"
          className="btn btn-ghost btn-square lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((value) => !value)}
        >
          {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>
      </nav>

      {/* mobile panel */}
      {mobileOpen && (
        <div className="border-t border-base-300 bg-base-100 lg:hidden">
          <ul className="container-page flex flex-col gap-1 py-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive(link.href)
                      ? "bg-primary/10 text-primary"
                      : "text-base-content/80 hover:bg-base-200"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="flex items-center justify-between border-t border-base-200 pt-3">
              <span className="text-sm font-medium text-base-content/70">
                Appearance
              </span>
              <ThemeToggle showLabel />
            </li>
            <li className="mt-1 pt-2">
              {isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="btn btn-primary btn-sm"
                  >
                    <FiUser aria-hidden /> Dashboard
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="btn btn-ghost btn-sm text-error"
                  >
                    <FiLogOut aria-hidden /> Log out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-primary btn-sm w-full"
                >
                  Log in
                </Link>
              )}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
