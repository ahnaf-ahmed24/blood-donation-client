import type { ReactNode } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import Footer from "@/components/Footer";

/**
 * Auth shell: brand bar, centred card and the shared footer.
 * Kept separate from the marketing navbar so sign-in feels focused.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-base-200/50">
      <header className="border-b border-base-300 bg-base-100">
        <div className="container-page flex h-16 items-center justify-between md:h-[4.5rem]">
          <Link href="/" aria-label="LifeLink home">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Link href="/" className="btn btn-ghost btn-sm text-sm">
              ← Back to home
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-2xl">{children}</div>
      </main>

      <Footer />
    </div>
  );
}
