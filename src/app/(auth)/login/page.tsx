"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { FiLock, FiMail } from "react-icons/fi";
import { authClient } from "@/lib/auth-client";
import { getAccessToken } from "@/lib/token";
import PageLoader from "@/components/PageLoader";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");

  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: form.email.trim(),
        password: form.password,
      });

      if (error) {
        toast.error(error.message ?? "Could not sign in");
        return;
      }

      // Warm the JWT cache so the first private API call is instant.
      await getAccessToken(true);
      toast.success("Welcome back!");
      router.push(next && next.startsWith("/") ? next : "/dashboard");
      router.refresh();
    } catch {
      toast.error("Could not sign in – please try again");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-lift sm:p-9">
      <div className="mb-7 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-base-content/65">
          Sign in to respond to blood requests and manage your donations.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="form-control">
          <span className="label-text mb-1.5 font-medium">
            Email <span className="text-error">*</span>
          </span>
          <span className="relative block">
            <FiMail
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
            />
            <input
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="you@example.com"
              className="input input-bordered w-full pl-10"
            />
          </span>
        </label>

        <label className="form-control">
          <span className="label-text mb-1.5 font-medium">
            Password <span className="text-error">*</span>
          </span>
          <span className="relative block">
            <FiLock
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
            />
            <input
              type="password"
              autoComplete="current-password"
              required
              minLength={6}
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
              placeholder="••••••••"
              className="input input-bordered w-full pl-10"
            />
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full"
        >
          {submitting && <span className="loading loading-spinner loading-sm" />}
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-base-content/65">
        New here?{" "}
        <Link
          href="/register"
          className="font-semibold text-primary hover:underline"
        >
          Create a donor account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading sign in…" />}>
      <LoginForm />
    </Suspense>
  );
}
