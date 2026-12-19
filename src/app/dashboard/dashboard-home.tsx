"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiDroplet,
  FiPlusCircle,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import toast from "react-hot-toast";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import RequestTable from "@/components/dashboard/RequestTable";
import AdminHome from "@/components/dashboard/AdminHome";
import ConfirmDialog from "@/components/ConfirmDialog";
import PageLoader from "@/components/PageLoader";
import { apiErrorMessage, deleteJson, getJson, patchJson } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { AdminStats, DonationRequest, DonationStatus } from "@/types";
import useDeferredLoad from "@/hooks/useDeferredLoad";

/** Donor / volunteer home: welcome + the three most recent requests. */
function RecentRequests({ title }: { title: string }) {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [pendingDelete, setPendingDelete] = useState<DonationRequest | null>(null);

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

  /** Owner may only flip inprogress → done | canceled (server enforces too). */
  async function setStatusValue(request: DonationRequest, value: DonationStatus) {
    setBusy(request.id);
    try {
      const updated = await patchJson<DonationRequest>(
        `/donation-requests/${request.id}/status`,
        { status: value }
      );
      setRequests((current) =>
        current.map((item) => (item.id === request.id ? updated : item))
      );
      toast.success(`${request.recipientName}'s request → ${value}`);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setBusy(pendingDelete.id);
    try {
      await deleteJson(`/donation-requests/${pendingDelete.id}`);
      setRequests((current) =>
        current.filter((item) => item.id !== pendingDelete.id)
      );
      toast.success("Request deleted");
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy("");
      setPendingDelete(null);
    }
  }

  if (loading) return <PageLoader label="Loading your requests…" />;

  // Requirement: hidden entirely when the user has no requests.
  if (requests.length === 0) return null;

  return (
    <div className="mt-6">
      <h2 className="mb-3 text-base font-bold">{title}</h2>
      <RequestTable
        requests={requests}
        rowActions={(request) => (
          <div className="flex flex-wrap justify-end gap-1">
            {request.status === "inprogress" && (
              <>
                <button
                  type="button"
                  disabled={busy === request.id}
                  onClick={() => void setStatusValue(request, "done")}
                  className="btn btn-ghost btn-success btn-xs"
                >
                  Done
                </button>
                <button
                  type="button"
                  disabled={busy === request.id}
                  onClick={() => void setStatusValue(request, "canceled")}
                  className="btn btn-ghost btn-error btn-xs"
                >
                  Cancel
                </button>
              </>
            )}
            <Link
              href={`/dashboard/edit-donation-request/${request.id}`}
              className="btn btn-ghost btn-xs"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => setPendingDelete(request)}
              aria-label="Delete request"
              className="btn btn-ghost btn-error btn-xs btn-square"
            >
              <FiTrash2 size={13} aria-hidden />
            </button>
            <Link
              href={`/donation-requests/${request.id}`}
              className="btn btn-ghost btn-primary btn-xs"
            >
              View <FiArrowRight size={12} aria-hidden />
            </Link>
          </div>
        )}
      />

      {/* Spec: the "view my all request" button sits below the table. */}
      <div className="mt-4 flex justify-end">
        <Link
          href="/dashboard/my-donation-requests"
          className="btn btn-outline btn-primary btn-sm"
        >
          View My All Request <FiArrowRight size={14} aria-hidden />
        </Link>
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this request?"
        message={`"${pendingDelete?.recipientName}" will be permanently removed. This cannot be undone.`}
        busy={busy === pendingDelete?.id}
        onConfirm={() => void confirmDelete()}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}

/** Admin home – stat cards + charts, per the brief. */
function AdminOverview({ welcomeName, canManageUsers }: { welcomeName: string; canManageUsers: boolean }) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    // Retry before surfacing an error: a cold API instance can drop the first
    // request, and the dashboard should heal itself rather than asking the
    // user to click through a transient outage.
    let message = "Could not load statistics";
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const data = await getJson<AdminStats>("/stats/overview");
        setStats(data);
        setLoading(false);
        return;
      } catch (err) {
        message = err instanceof Error ? err.message : "Could not load statistics";
        if (attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, 700 * attempt));
        }
      }
    }
    setError(message);
    setLoading(false);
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

  return <AdminHome stats={stats} welcomeName={welcomeName} canManageUsers={canManageUsers} />;
}

export default function DashboardPage() {
  const { profile } = useAuth();

  if (!profile) return <PageLoader label="Loading your dashboard…" />;

  const firstName = profile.name.split(" ")[0];

  // Spec: the volunteer home is the same overview as the admin home.
  if (profile.role === "admin" || profile.role === "volunteer") {
    return (
      <AdminOverview welcomeName={firstName} canManageUsers={profile.role === "admin"} />
    );
  }

  return (
    <>
      <DashboardHeader
        title={`Welcome back, ${firstName} 👋`}
        description={
          `Thanks for being a registered ${profile.bloodGroup} donor in ${profile.district}. Every response you make gets blood to someone faster.`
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

      <RecentRequests title="Your recent donation requests" />
    </>
  );
}
