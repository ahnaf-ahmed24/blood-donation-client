"use client";

import { useCallback, useState } from "react";
import { FiHeart, FiTrendingUp } from "react-icons/fi";
import RequireAuth from "@/components/RequireAuth";
import PageLoader from "@/components/PageLoader";
import SectionHeading from "@/components/SectionHeading";
import Pagination from "@/components/Pagination";
import GiveFundModal from "@/components/funding/GiveFundModal";
import AosInit from "@/components/AosInit";
import { getJsonWithMeta } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { Funding, PageMeta } from "@/types";
import useDeferredLoad from "@/hooks/useDeferredLoad";

const LIMIT = 15;

function FundingContent() {
  const [funds, setFunds] = useState<Funding[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getJsonWithMeta<Funding[]>(
        `/fundings?page=${page}&limit=${LIMIT}`
      );
      setFunds(result.data ?? []);
      setMeta(result.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load funding history");
      setFunds([]);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useDeferredLoad(load);

  function handleFunded() {
    setPage(1);
    void load();
  }

  return (
    <>
      {/* header */}
      <section className="border-b border-base-300 bg-base-200/60">
        <div className="container-page py-12 md:py-16">
          <SectionHeading
            eyebrow="Funding"
            title="Every contribution keeps the mission moving"
            description="Funds cover donation camps, transport and screening kits. The table below lists every contribution made on LifeLink."
          />

          <div
            data-aos="fade-up"
            className="mx-auto mt-9 grid max-w-3xl gap-5 sm:grid-cols-2"
          >
            <div className="rounded-2xl border border-base-300 bg-base-100 p-5 text-center shadow-soft">
              <p className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/50">
                <FiTrendingUp aria-hidden /> Total funds raised
              </p>
              <p className="mt-2 text-3xl font-extrabold text-primary">
                {formatMoney(meta?.totalAmount ?? 0)}
              </p>
              <p className="mt-1 text-xs text-base-content/50">
                across {meta?.total ?? 0} contribution{meta?.total === 1 ? "" : "s"}
              </p>
            </div>

            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-5 text-center">
              <p className="text-sm leading-relaxed text-base-content/70">
                Give any amount you can – small, regular contributions are what
                keep the camps running.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="btn btn-primary"
              >
                <FiHeart aria-hidden /> Give a fund
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* table */}
      <section className="container-page py-10 md:py-14">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Funding history</h2>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn btn-primary btn-sm"
          >
            <FiHeart aria-hidden /> Give a fund
          </button>
        </div>

        {loading ? (
          <PageLoader label="Loading funding history…" />
        ) : error ? (
          <div className="rounded-2xl border border-error/30 bg-error/5 p-8 text-center">
            <p className="font-semibold text-error">{error}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="btn btn-primary btn-sm mt-4"
            >
              Try again
            </button>
          </div>
        ) : funds.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-base-300 bg-base-200/50 px-6 py-14 text-center">
            <h3 className="text-lg font-bold">No contributions yet</h3>
            <p className="mt-1 text-sm text-base-content/60">
              Be the first to fund a donation drive.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="btn btn-primary btn-sm mt-4"
            >
              Give a fund
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-soft">
              <table className="table table-zebra">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-base-content/60">
                    <th>Donor</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Method</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {funds.map((fund) => (
                    <tr key={fund.id}>
                      <td>
                        <p className="font-semibold">{fund.userName}</p>
                        <p className="text-xs text-base-content/50">{fund.userEmail}</p>
                      </td>
                      <td className="font-bold text-primary">
                        {formatMoney(fund.amount, fund.currency)}
                      </td>
                      <td className="text-sm">{formatDateTime(fund.fundingDate)}</td>
                      <td>
                        <span
                          className={`badge badge-sm capitalize ${
                            fund.paymentMethod === "stripe"
                              ? "badge-info badge-soft"
                              : "badge-ghost"
                          }`}
                        >
                          {fund.paymentMethod}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-sm capitalize badge-success badge-soft">
                          {fund.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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

      <GiveFundModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onFunded={handleFunded}
      />

      {/* Must stay last: AOS only touches the elements above once they are hydrated. */}
      <AosInit />
    </>
  );
}

/** Funding page is private – any signed-in role may contribute and read. */
export default function FundingPage() {
  return (
    <RequireAuth>
      <FundingContent />
    </RequireAuth>
  );
}
