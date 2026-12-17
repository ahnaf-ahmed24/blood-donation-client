"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiDollarSign,
  FiDroplet,
  FiPlusCircle,
  FiSearch,
} from "react-icons/fi";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import RequestTable from "@/components/dashboard/RequestTable";
import AdminHome from "@/components/dashboard/AdminHome";
import PageLoader from "@/components/PageLoader";
import { getJson } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import type { AdminStats, DonationRequest } from "@/types";
import useDeferredLoad from "@/hooks/useDeferredLoad";

/** Donor / volunteer home: welcome + the three most recent requests. */
function RecentRequests({ title }: { title: string }) {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const data = await getJson<DonationRequest[]>("/donation-requests/recent");
        if (alive) setRequests(data ?? []);
      } catch {
        if (alive) setRequests([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading your requests…" />;

  // Requirement: hidden entirely when the user has no requests.
  if (requests.length === 0) return null;

  return (
    <div className="mt-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold">{title}</h2>
        <Link
          href="/dashboard/my-donation-requests"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5"
        >
          View my all requests <FiArrowRight size={14} aria-hidden />
        </Link>
      </div>
      <RequestTable requests={requests} />
    </div>
  );
}

/** Volunteer home: funding total + platform wide quick actions. */
function VolunteerHome() {
  const [funding, setFunding] = useState<number | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const data = await getJson<{ totalAmount: number }>("/stats/funding");
        setFunding(data?.totalAmount ?? 0);
      } catch {
        setFunding(null);
      }
    })();
  }, []);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/50">
            <FiDollarSign aria-hidden /> Total funds
          </p>
          <p className="mt-2 text-3xl font-extrabold text-success">
            {funding === null ? "—" : formatMoney(funding)}
          </p>
          <p className="mt-1 text-xs text-base-content/55">
            raised by the community to date
          </p>
          <Link href="/funding" className="btn btn-outline btn-success btn-sm mt-4">
            Open funding page
          </Link>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/50">
            <FiDroplet aria-hidden /> Your volunteer tools
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <Link href="/dashboard/all-blood-donation-request" className="btn btn-primary btn-sm justify-start">
              Review all blood requests
            </Link>
            <Link href="/donation-requests" className="btn btn-outline btn-primary btn-sm justify-start">
              Public request directory
            </Link>
            <Link href="/search" className="btn btn-outline btn-primary btn-sm justify-start">
              <FiSearch aria-hidden /> Search donors
            </Link>
          </div>
        </div>
      </div>

      <RecentRequests title="Latest donation requests" />
    </>
  );
}

/** Admin home – stat cards + charts, per the brief. */
function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getJson<AdminStats>("/stats/overview");
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load statistics");
    } finally {
      setLoading(false);
    }
  }, []);

  useDeferredLoad(load);

  if (loading) return <PageLoader label="Loading statistics…" />;

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-error/30 bg-error/5 p-8 text-center">
        <p className="font-semibold text-error">{error}</p>
        <button type="button" onClick={() => void load()} className="btn btn-primary btn-sm mt-4">
          Try again
        </button>
      </div>
    );
  }

  return <AdminHome stats={stats} />;
}

export default function DashboardPage() {
  const { profile } = useAuth();

  if (!profile) return <PageLoader label="Loading your dashboard…" />;

  const firstName = profile.name.split(" ")[0];

  if (profile.role === "admin") return <AdminOverview />;

  return (
    <>
      <DashboardHeader
        title={`Welcome back, ${firstName} 👋`}
        description={
          profile.role === "volunteer"
            ? "You help keep the request directory accurate. Here is everything at a glance."
            : `Thanks for being a registered ${profile.bloodGroup} donor in ${profile.district}. Every response you make gets blood to someone faster.`
        }
        actions={
          <Link
            href="/dashboard/create-donation-request"
            className="btn btn-primary btn-sm"
          >
            <FiPlusCircle aria-hidden /> Create request
          </Link>
        }
      />

      {/* donor summary strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
            Blood group
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-primary">
            {profile.bloodGroup || "—"}
          </p>
        </div>
        <div className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
            Location
          </p>
          <p className="mt-1.5 truncate text-lg font-bold">
            {profile.upazila}, {profile.district}
          </p>
        </div>
        <div className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
            Account
          </p>
          <p className="mt-1.5 text-lg font-bold capitalize">
            {profile.status === "active" ? "Active donor" : "Blocked"}
          </p>
        </div>
      </div>

      {/* quick actions */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/dashboard/create-donation-request"
          className="group rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lift"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
            <FiPlusCircle size={22} aria-hidden />
          </span>
          <h3 className="mt-3 font-bold">Create a blood request</h3>
          <p className="mt-1 text-sm text-base-content/60">
            Post a donation need for someone you care about.
          </p>
        </Link>

        <Link
          href="/donation-requests"
          className="group rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lift"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary/10 text-secondary">
            <FiDroplet size={22} aria-hidden />
          </span>
          <h3 className="mt-3 font-bold">Respond to open requests</h3>
          <p className="mt-1 text-sm text-base-content/60">
            Find a pending request you can help with.
          </p>
        </Link>

        <Link
          href="/search"
          className="group rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lift"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-info/10 text-info">
            <FiSearch size={22} aria-hidden />
          </span>
          <h3 className="mt-3 font-bold">Search for a donor</h3>
          <p className="mt-1 text-sm text-base-content/60">
            Filter the donor directory and export it as PDF.
          </p>
        </Link>
      </div>

      {profile.role === "volunteer" ? (
        <VolunteerHome />
      ) : (
        <RecentRequests title="Your recent donation requests" />
      )}
    </>
  );
}
