"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { FiSearch } from "react-icons/fi";
import toast from "react-hot-toast";
import RequireAuth from "@/components/RequireAuth";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import PageLoader from "@/components/PageLoader";
import Pagination from "@/components/Pagination";
import { StatusBadge, BloodGroupBadge } from "@/components/Badges";
import { getJsonWithMeta, patchJson, apiErrorMessage } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import { DONATION_STATUSES } from "@/types";
import type { DonationRequest, DonationStatus, PageMeta } from "@/types";
import useDeferredLoad from "@/hooks/useDeferredLoad";

const LIMIT = 10;
type StatusFilter = DonationStatus | "";

function AllBloodRequests() {
  const { profile } = useAuth();

  const [status, setStatus] = useState<StatusFilter>("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
      if (status) query.set("status", status);
      const result = await getJsonWithMeta<DonationRequest[]>(
        `/donation-requests/all?${query.toString()}`
      );
      setRequests(result.data ?? []);
      setMeta(result.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load requests");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useDeferredLoad(load);

  // Volunteer/admin may set any status – the API applies the role rules.
  async function setStatusValue(request: DonationRequest, value: DonationStatus) {
    setBusy(request.id);
    try {
      await patchJson<DonationRequest>(`/donation-requests/${request.id}/status`, {
        status: value,
      });
      toast.success(`${request.recipientName}'s request → ${value}`);
      void load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy("");
    }
  }

  const filtered = search.trim()
    ? requests.filter((request) => {
        const needle = search.trim().toLowerCase();
        return (
          request.recipientName.toLowerCase().includes(needle) ||
          request.hospitalName.toLowerCase().includes(needle) ||
          request.requesterName.toLowerCase().includes(needle) ||
          request.bloodGroup.toLowerCase().includes(needle)
        );
      })
    : requests;

  return (
    <>
      <DashboardHeader
        title="All blood donation requests"
        description="Platform-wide view for admins and volunteers. Volunteers may update a status – that is their only write on this page."
        actions={
          <span className="badge badge-ghost">
            {meta ? `${meta.total} requests` : "…"}
          </span>
        }
      />

      {/* filters */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <FiSearch
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter this page by recipient, hospital or requester…"
            className="input input-bordered w-full pl-10"
            aria-label="Filter requests"
          />
        </label>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as StatusFilter);
            setPage(1);
          }}
          className="select select-bordered w-full lg:w-48"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {DONATION_STATUSES.map((value) => (
            <option key={value} value={value} className="capitalize">
              {value}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <PageLoader label="Loading requests…" />
      ) : error ? (
        <div className="rounded-2xl border border-error/30 bg-error/5 p-8 text-center">
          <p className="font-semibold text-error">{error}</p>
          <button type="button" onClick={() => void load()} className="btn btn-primary btn-sm mt-4">
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-soft">
            <table className="table">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-base-content/60">
                  <th>Recipient</th>
                  <th>Blood</th>
                  <th>Requester</th>
                  <th>Hospital</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((request) => (
                  <tr key={request.id} className="hover">
                    <td>
                      <p className="font-semibold">{request.recipientName}</p>
                      <p className="text-xs text-base-content/50">
                        {request.recipientUpazila}, {request.recipientDistrict}
                      </p>
                    </td>
                    <td>
                      <BloodGroupBadge group={request.bloodGroup} size="sm" />
                    </td>
                    <td className="text-sm">
                      {request.requesterName}
                      <span className="block text-xs text-base-content/50">
                        {request.requesterEmail}
                      </span>
                    </td>
                    <td className="max-w-[12rem] truncate text-sm">
                      {request.hospitalName}
                    </td>
                    <td className="text-sm">
                      {formatDate(request.donationDate)}
                      <span className="block text-xs text-base-content/50">
                        {formatTime(request.donationTime)}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={request.status} />
                    </td>
                    <td>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Link
                          href={`/donation-requests/${request.id}`}
                          className="btn btn-ghost btn-primary btn-xs"
                        >
                          View
                        </Link>

                        {request.status === "pending" && (
                          <button
                            type="button"
                            disabled={busy === request.id}
                            onClick={() => void setStatusValue(request, "inprogress")}
                            className="btn btn-outline btn-info btn-xs capitalize"
                          >
                            Start
                          </button>
                        )}

                        {request.status === "inprogress" && (
                          <>
                            <button
                              type="button"
                              disabled={busy === request.id}
                              onClick={() => void setStatusValue(request, "done")}
                              className="btn btn-success btn-xs"
                            >
                              Done
                            </button>
                            <button
                              type="button"
                              disabled={busy === request.id}
                              onClick={() => void setStatusValue(request, "canceled")}
                              className="btn btn-outline btn-error btn-xs"
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {(request.status === "done" || request.status === "canceled") && (
                          <button
                            type="button"
                            disabled={busy === request.id}
                            onClick={() => void setStatusValue(request, "pending")}
                            className="btn btn-ghost btn-xs"
                          >
                            Reopen
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <div className="px-6 py-10 text-center text-sm text-base-content/60">
                No requests match these filters.
              </div>
            )}
          </div>

          <Pagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 1}
            onChange={setPage}
            summary={
              meta && meta.total > 0
                ? `${(meta.page - 1) * meta.limit + 1}–${Math.min(
                    meta.page * meta.limit,
                    meta.total
                  )} of ${meta.total}`
                : undefined
            }
          />
        </>
      )}

      {profile?.role === "volunteer" && (
        <p className="mt-4 text-xs text-base-content/50">
          As a volunteer you can update a request status but you cannot create,
          edit or delete other people&rsquo;s requests from this page.
        </p>
      )}
    </>
  );
}

/** Admin + volunteer only. */
export default function AllBloodDonationRequestsPage() {
  return (
    <RequireAuth roles={["admin", "volunteer"]}>
      <AllBloodRequests />
    </RequireAuth>
  );
}
