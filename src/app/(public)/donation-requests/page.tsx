"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { FiSearch } from "react-icons/fi";
import SectionHeading from "@/components/SectionHeading";
import RequestCard from "@/components/RequestCard";
import Pagination from "@/components/Pagination";
import PageLoader from "@/components/PageLoader";
import { getJsonWithMeta } from "@/lib/api";
import { BLOOD_GROUPS } from "@/types";
import type { DonationRequest, PageMeta } from "@/types";
import useDeferredLoad from "@/hooks/useDeferredLoad";

const LIMIT = 9;

export default function DonationRequestsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
      if (bloodGroup) query.set("bloodGroup", bloodGroup);
      const result = await getJsonWithMeta<DonationRequest[]>(
        `/donation-requests/public?${query.toString()}`
      );
      setRequests(result.data ?? []);
      setMeta(result.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load requests");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [page, bloodGroup]);

  useDeferredLoad(load);

  function selectBloodGroup(group: string) {
    setBloodGroup(group);
    setPage(1);
  }

  return (
    <>
      {/* page header */}
      <section className="border-b border-base-300 bg-base-200/60">
        <div className="container-page py-12 md:py-16">
          <SectionHeading
            eyebrow="Open requests"
            title="Blood donation requests"
            description="Only pending requests are shown here. Find one you can help with and confirm the donation from its details page."
          />
        </div>
      </section>

      <section className="container-page py-10 md:py-14">
        {/* filters */}
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-semibold">Blood group:</span>
            <button
              type="button"
              onClick={() => selectBloodGroup("")}
              className={`btn btn-sm ${bloodGroup === "" ? "btn-primary" : "btn-outline btn-primary btn-sm"}`}
            >
              All
            </button>
            {BLOOD_GROUPS.map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => selectBloodGroup(group)}
                className={`btn btn-sm ${bloodGroup === group ? "btn-primary" : "btn-outline btn-primary btn-sm"}`}
              >
                {group}
              </button>
            ))}
          </div>

          {meta && (
            <p className="text-sm text-base-content/55">
              <strong className="text-base-content">{meta.total}</strong> pending
              request{meta.total === 1 ? "" : "s"}
              {bloodGroup ? ` for ${bloodGroup}` : ""} · page {meta.page} of{" "}
              {meta.totalPages}
            </p>
          )}
        </div>

        {/* results */}
        {loading ? (
          <PageLoader label="Loading open requests…" />
        ) : error ? (
          <div className="rounded-2xl border border-error/30 bg-error/5 p-8 text-center">
            <p className="font-semibold text-error">{error}</p>
            <button type="button" onClick={() => void load()} className="btn btn-primary btn-sm mt-4">
              Try again
            </button>
          </div>
        ) : requests.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-base-300 bg-base-200/50 px-6 py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
              <FiSearch size={26} aria-hidden />
            </span>
            <div>
              <h3 className="text-lg font-bold">No matching requests</h3>
              <p className="mt-1 max-w-md text-sm text-base-content/60">
                {bloodGroup
                  ? `There are no open ${bloodGroup} requests right now. Try another blood group.`
                  : "There are no open blood donation requests right now."}
              </p>
            </div>
            <Link href="/dashboard/create-donation-request" className="btn btn-primary btn-sm">
              Create a request
            </Link>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {requests.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))}
            </div>

            <Pagination
              page={meta?.page ?? page}
              totalPages={meta?.totalPages ?? 1}
              onChange={setPage}
              summary={
                meta
                  ? `${(meta.page - 1) * meta.limit + 1}–${Math.min(
                      meta.page * meta.limit,
                      meta.total
                    )} of ${meta.total}`
                  : undefined
              }
            />
          </>
        )}
      </section>
    </>
  );
}
