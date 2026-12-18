"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { FiPlusCircle, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";
import RequireAuth from "@/components/RequireAuth";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import RequestTable from "@/components/dashboard/RequestTable";
import ConfirmDialog from "@/components/ConfirmDialog";
import PageLoader from "@/components/PageLoader";
import Pagination from "@/components/Pagination";
import { apiErrorMessage, deleteJson, getJsonWithMeta, patchJson } from "@/lib/api";
import type { DonationRequest, DonationStatus, PageMeta } from "@/types";
import { DONATION_STATUSES } from "@/types";
import useDeferredLoad from "@/hooks/useDeferredLoad";

const LIMIT = 10;

function MyRequests() {
  const [status, setStatus] = useState<DonationStatus | "">("");
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [pendingDelete, setPendingDelete] = useState<DonationRequest | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
      if (status) query.set("status", status);
      const result = await getJsonWithMeta<DonationRequest[]>(
        `/donation-requests/mine?${query.toString()}`
      );
      setRequests(result.data ?? []);
      setMeta(result.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your requests");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useDeferredLoad(load);

  function selectStatus(value: DonationStatus | "") {
    setStatus(value);
    setPage(1);
  }

  async function remove() {
    if (!pendingDelete) return;
    setBusy(pendingDelete.id);
    try {
      await deleteJson(`/donation-requests/${pendingDelete.id}`);
      toast.success("Request deleted");
      setPendingDelete(null);
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete");
    } finally {
      setBusy("");
    }
  }

  /** Owner may only flip inprogress → done | canceled (server enforces too). */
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

  return (
    <>
      <DashboardHeader
        title="My donation requests"
        description="Every request you have posted, newest first. Filter by status or open one to manage it."
        actions={
          <Link href="/dashboard/create-donation-request" className="btn btn-primary btn-sm">
            <FiPlusCircle aria-hidden /> New request
          </Link>
        }
      />

      {/* status filter */}
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-base-300 bg-base-100 p-4">
        <span className="mr-1 text-sm font-semibold">Status:</span>
        <button
          type="button"
          onClick={() => selectStatus("")}
          className={`btn btn-sm ${status === "" ? "btn-primary" : "btn-outline btn-primary"}`}
        >
          All
        </button>
        {DONATION_STATUSES.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => selectStatus(value)}
            className={`btn btn-sm capitalize ${
              status === value ? "btn-primary" : "btn-outline btn-primary"
            }`}
          >
            {value}
          </button>
        ))}

        {meta && (
          <span className="ml-auto text-sm text-base-content/55">
            {meta.total} request{meta.total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {loading ? (
        <PageLoader label="Loading your requests…" />
      ) : error ? (
        <div className="rounded-2xl border border-error/30 bg-error/5 p-8 text-center">
          <p className="font-semibold text-error">{error}</p>
          <button type="button" onClick={() => void load()} className="btn btn-primary btn-sm mt-4">
            Try again
          </button>
        </div>
      ) : (
        <>
          <RequestTable
            requests={requests}
            emptyAction={
              status ? (
                <button
                  type="button"
                  onClick={() => selectStatus("")}
                  className="btn btn-outline btn-primary btn-sm"
                >
                  Clear filter
                </button>
              ) : (
                <Link href="/dashboard/create-donation-request" className="btn btn-primary btn-sm">
                  <FiPlusCircle aria-hidden /> Create your first request
                </Link>
              )
            }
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
                  href={`/donation-requests/${request.id}`}
                  className="btn btn-ghost btn-primary btn-xs"
                >
                  View
                </Link>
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
              </div>
            )}
          />

          <ConfirmDialog
            open={pendingDelete !== null}
            title="Delete this request?"
            message={`"${pendingDelete?.recipientName}" will be permanently removed. This cannot be undone.`}
            busy={busy === pendingDelete?.id}
            onConfirm={() => void remove()}
            onClose={() => setPendingDelete(null)}
          />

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
    </>
  );
}

export default function MyDonationRequestsPage() {
  return (
    <RequireAuth>
      <MyRequests />
    </RequireAuth>
  );
}
