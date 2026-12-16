"use client";

import { useCallback, useEffect, use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiClock,
  FiEdit3,
  FiMapPin,
  FiTrash2,
  FiUser,
  FiX,
} from "react-icons/fi";
import RequireAuth from "@/components/RequireAuth";
import PageLoader from "@/components/PageLoader";
import { BloodGroupBadge, StatusBadge } from "@/components/Badges";
import { getJson, deleteJson, postJson, patchJson, apiErrorMessage } from "@/lib/api";
import { formatDate, formatTime, timeAgo } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import type { DonationRequest, DonationStatus } from "@/types";

function RequestDetailsContent({ id }: { id: string }) {
  const router = useRouter();
  const { profile } = useAuth();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getJson<DonationRequest>(`/donation-requests/${id}`);
      setRequest(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load this request");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const isOwner = Boolean(
    request && profile && request.createdBy === profile.id
  );
  const canDonate =
    request?.status === "pending" && profile?.status === "active" && !isOwner;
  const canManage =
    isOwner || profile?.role === "admin" || profile?.role === "volunteer";

  async function confirmDonation() {
    if (!request) return;
    setBusy(true);
    try {
      const updated = await postJson<DonationRequest>(
        `/donation-requests/${request.id}/donate`
      );
      setRequest(updated);
      setModalOpen(false);
      toast.success("Thank you! Your donation is now in progress.");
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(status: DonationStatus) {
    if (!request) return;
    setBusy(true);
    try {
      const updated = await patchJson<DonationRequest>(
        `/donation-requests/${request.id}/status`,
        { status }
      );
      setRequest(updated);
      toast.success(`Status updated to ${status}`);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function removeRequest() {
    if (!request) return;
    if (!window.confirm("Delete this donation request permanently?")) return;
    setBusy(true);
    try {
      await deleteJson(`/donation-requests/${request.id}`);
      toast.success("Request deleted");
      router.push("/dashboard/my-donation-requests");
    } catch (err) {
      toast.error(apiErrorMessage(err));
      setBusy(false);
    }
  }

  if (loading) return <PageLoader label="Loading request…" />;

  if (error || !request) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-error/30 bg-error/5 px-6 py-12 text-center">
        <h2 className="text-xl font-bold text-error">Request unavailable</h2>
        <p className="mt-2 text-sm text-base-content/65">{error}</p>
        <div className="mt-5 flex justify-center gap-3">
          <button type="button" onClick={() => void load()} className="btn btn-primary btn-sm">
            Try again
          </button>
          <Link href="/donation-requests" className="btn btn-ghost btn-sm">
            Back to requests
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6">
        <Link
          href="/donation-requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-base-content/65 transition-colors hover:text-primary"
        >
          <FiArrowLeft aria-hidden /> All donation requests
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* main card */}
        <article className="overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-soft">
          <div className="flex flex-wrap items-center gap-4 border-b border-base-200 bg-base-200/60 px-6 py-5">
            <BloodGroupBadge group={request.bloodGroup} size="lg" />
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">
                {request.recipientName}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-base-content/60">
                <FiMapPin aria-hidden />
                {request.recipientUpazila}, {request.recipientDistrict}
              </p>
            </div>
            <StatusBadge status={request.status} />
          </div>

          <div className="px-6 py-5">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <Detail label="Hospital" value={request.hospitalName} icon={<FiUser aria-hidden />} />
              <Detail
                label="Full address"
                value={request.fullAddressLine}
                icon={<FiMapPin aria-hidden />}
              />
              <Detail
                label="Donation date"
                value={formatDate(request.donationDate)}
                icon={<FiClock aria-hidden />}
              />
              <Detail
                label="Donation time"
                value={formatTime(request.donationTime)}
                icon={<FiClock aria-hidden />}
              />
              <Detail label="Requested by" value={request.requesterName} icon={<FiUser aria-hidden />} />
              <Detail
                label="Posted"
                value={timeAgo(request.createdAt)}
                icon={<FiClock aria-hidden />}
              />
            </dl>

            <div className="mt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-base-content/50">
                Message from the requester
              </h2>
              <p className="mt-2 rounded-2xl bg-base-200/70 px-4 py-3.5 text-sm leading-relaxed text-base-content/75">
                {request.requestMessage || "No additional message."}
              </p>
            </div>
          </div>
        </article>

        {/* side card */}
        <aside className="flex h-full flex-col gap-5 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-soft">
          {request.donorName ? (
            <div className="rounded-2xl border border-success/30 bg-success/5 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-success">
                <FiCheckCircle aria-hidden /> Donor confirmed
              </p>
              <p className="mt-1 text-sm text-base-content/70">
                <strong>{request.donorName}</strong> · {request.donorEmail}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-base-300 bg-base-200/60 p-4">
              <p className="text-sm font-semibold">No donor confirmed yet</p>
              <p className="mt-1 text-sm text-base-content/60">
                Confirm your donation to become the donor for this request.
              </p>
            </div>
          )}

          {/* donor action */}
          {canDonate && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="btn btn-primary w-full"
            >
              Donate for this person
            </button>
          )}

          {isOwner && request.status === "pending" && !canDonate && (
            <p className="text-xs text-base-content/50">
              This is your own request – share it so a donor can respond.
            </p>
          )}

          {profile?.status === "blocked" && (
            <p className="rounded-lg bg-error/10 px-3 py-2 text-xs font-medium text-error">
              Your account is blocked – donations cannot be confirmed.
            </p>
          )}

          {/* owner / admin / volunteer management */}
          {canManage && (
            <div className="border-t border-base-200 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
                Manage
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {isOwner && request.status !== "done" && request.status !== "canceled" && (
                  <Link
                    href={`/dashboard/edit-donation-request/${request.id}`}
                    className="btn btn-outline btn-primary btn-sm"
                  >
                    <FiEdit3 aria-hidden /> Edit
                  </Link>
                )}

                {request.status === "inprogress" && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void changeStatus("done")}
                      className="btn btn-success btn-sm"
                    >
                      Mark done
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void changeStatus("canceled")}
                      className="btn btn-outline btn-error btn-sm"
                    >
                      Cancel
                    </button>
                  </>
                )}

                {isOwner && request.status === "pending" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void removeRequest()}
                    className="btn btn-outline btn-error btn-sm"
                  >
                    <FiTrash2 aria-hidden /> Delete
                  </button>
                )}
              </div>

              <p className="mt-3 text-[0.7rem] leading-relaxed text-base-content/45">
                Role rules: donors may only change their own in-progress request to
                done or canceled; volunteers and admins may set any status.
              </p>
            </div>
          )}

          <div className="mt-auto border-t border-base-200 pt-4 text-xs text-base-content/45">
            Request ID: <span className="font-mono">{request.id}</span>
          </div>
        </aside>
      </div>

      {/* donate modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
            onClick={() => !busy && setModalOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Confirm donation"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-lift"
            >
              <div className="flex items-center justify-between bg-primary px-6 py-4 text-primary-content">
                <h2 className="text-lg font-bold">Confirm your donation</h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={busy}
                  aria-label="Close"
                  className="btn btn-ghost btn-sm btn-square text-primary-content"
                >
                  <FiX aria-hidden />
                </button>
              </div>

              <div className="space-y-4 px-6 py-5">
                <p className="text-sm leading-relaxed text-base-content/70">
                  You are confirming that you will donate blood for{" "}
                  <strong>{request.recipientName}</strong> at{" "}
                  <strong>{request.hospitalName}</strong> on{" "}
                  <strong>{formatDate(request.donationDate)}</strong> at{" "}
                  <strong>{formatTime(request.donationTime)}</strong>.
                </p>

                <div className="flex items-center gap-3 rounded-2xl bg-base-200/70 p-3.5">
                  {profile?.avatar && (
                    <span className="relative h-10 w-10 overflow-hidden rounded-full bg-base-300">
                      <Image
                        src={profile.avatar}
                        alt=""
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{profile?.name}</p>
                    <p className="truncate text-xs text-base-content/55">
                      {profile?.email} · {profile?.bloodGroup}
                    </p>
                  </div>
                </div>

                <p className="rounded-lg bg-warning/10 px-3 py-2 text-xs leading-relaxed text-base-content/70">
                  The request status will move from <strong>pending</strong> to{" "}
                  <strong>in progress</strong>. Please show up – a family is
                  counting on you.
                </p>

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setModalOpen(false)}
                    className="btn btn-ghost"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void confirmDonation()}
                    className="btn btn-primary"
                  >
                    {busy && <span className="loading loading-spinner loading-sm" />}
                    {busy ? "Confirming…" : "Yes, I will donate"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Detail({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/50">
        {icon} {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-base-content">{value}</dd>
    </div>
  );
}

/** Details page is private – the brief requires JWT auth for this data. */
export default function RequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  return (
    <section className="container-page py-10 md:py-14">
      <RequireAuth>
        <RequestDetailsContent id={id} />
      </RequireAuth>
    </section>
  );
}
