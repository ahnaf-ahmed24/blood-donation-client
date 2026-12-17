import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";

/**
 * Root 404 – reached for any URL that matches no route (and for `notFound()`
 * thrown anywhere). Keeps the marketing chrome so a mistyped link still looks
 * like part of the site instead of a server error page.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg text-center">
          <p className="text-7xl font-black tracking-tight text-primary/15 sm:text-8xl">
            404
          </p>
          <h1 className="-mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
            This page could not be found
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-base-content/60">
            The link may be out of date, or the donation request you were
            looking for has already been completed and removed.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="btn btn-primary">
              Back to home
            </Link>
            <Link href="/donation-requests" className="btn btn-outline btn-primary">
              Browse open requests
            </Link>
            <Link href="/search" className="btn btn-ghost">
              Find a donor
            </Link>
          </div>
        </div>
      </main>

      <Footer />
      <Chatbot />
    </div>
  );
}
