"use client";

import { useMemo, useState, type FormEvent } from "react";
import { FiDownload, FiSearch, FiUser } from "react-icons/fi";
import toast from "react-hot-toast";
import SectionHeading from "@/components/SectionHeading";
import AosInit from "@/components/AosInit";
import { BloodGroupBadge } from "@/components/Badges";
import Avatar from "@/components/Avatar";
import { getEnvelope } from "@/lib/api";
import { districtNames, upazilaNamesFor } from "@/lib/locations";
import { exportDonorsPdf } from "@/lib/pdf";
import { BLOOD_GROUPS } from "@/types";
import type { DonorResult } from "@/types";

type Criteria = { bloodGroup: string; district: string; upazila: string };

const EMPTY: Criteria = { bloodGroup: "", district: "", upazila: "" };

export default function SearchPage() {
  const [criteria, setCriteria] = useState<Criteria>(EMPTY);
  const [results, setResults] = useState<DonorResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);

  const upazilaOptions = useMemo(
    () => upazilaNamesFor(criteria.district),
    [criteria.district]
  );

  function update(field: keyof Criteria, value: string) {
    setCriteria((current) => {
      const next = { ...current, [field]: value };
      if (field === "district") next.upazila = "";
      return next;
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (searching) return;

    if (!criteria.bloodGroup && !criteria.district && !criteria.upazila) {
      toast.error("Choose at least one search criterion");
      return;
    }

    setSearching(true);
    try {
      const query = new URLSearchParams();
      if (criteria.bloodGroup) query.set("bloodGroup", criteria.bloodGroup);
      if (criteria.district) query.set("district", criteria.district);
      if (criteria.upazila) query.set("upazila", criteria.upazila);

      const envelope = await getEnvelope<DonorResult[]>(
        `/users/search?${query.toString()}`
      );
      setResults(envelope.data ?? []);
      setSearched(true);
      if ((envelope.data ?? []).length === 0) {
        toast("No donors matched that search", { icon: "🔍" });
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Search failed");
      setResults([]);
      setSearched(true);
    } finally {
      setSearching(false);
    }
  }

  function handlePdf() {
    if (!results?.length) return;
    try {
      exportDonorsPdf(results, criteria);
      toast.success("PDF downloaded");
    } catch {
      toast.error("Could not generate the PDF");
    }
  }

  return (
    <>
      {/* search hero */}
      <section className="border-b border-base-300 bg-base-200/60">
        <div className="container-page py-12 md:py-16">
          <SectionHeading
            eyebrow="Donor finder"
            title="Search for a blood donor"
            description="Filter the donor directory by blood group, district and upazila. Results appear only after you run a search."
          />

          <form
            onSubmit={handleSubmit}
            data-aos="fade-up"
            className="mx-auto mt-9 max-w-4xl rounded-3xl border border-base-300 bg-base-100 p-5 shadow-lift sm:p-6"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="form-control">
                <span className="label-text mb-1.5 font-medium">Blood group</span>
                <select
                  value={criteria.bloodGroup}
                  onChange={(event) => update("bloodGroup", event.target.value)}
                  className="select select-bordered w-full"
                >
                  <option value="">Any blood group</option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-control">
                <span className="label-text mb-1.5 font-medium">District</span>
                <select
                  value={criteria.district}
                  onChange={(event) => update("district", event.target.value)}
                  className="select select-bordered w-full"
                >
                  <option value="">Any district</option>
                  {districtNames.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-control">
                <span className="label-text mb-1.5 font-medium">Upazila</span>
                <select
                  value={criteria.upazila}
                  disabled={!criteria.district}
                  onChange={(event) => update("upazila", event.target.value)}
                  className="select select-bordered w-full disabled:opacity-60"
                >
                  <option value="">
                    {criteria.district ? "Any upazila" : "Choose a district first"}
                  </option>
                  {upazilaOptions.map((upazila) => (
                    <option key={upazila} value={upazila}>
                      {upazila}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="submit"
                disabled={searching}
                className="btn btn-primary h-[3rem] w-full self-end lg:h-[3rem]"
              >
                {searching ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  <FiSearch aria-hidden />
                )}
                {searching ? "Searching…" : "Search"}
              </button>
            </div>

            <p className="mt-4 text-xs text-base-content/50">
              Only <strong>active</strong> donors are listed, and contact details
              are shared only after a donation request is accepted.
            </p>
          </form>
        </div>
      </section>

      {/* results */}
      <section className="container-page py-10 md:py-14">
        {!searched ? (
          /* challenge rule: nothing is shown until the user searches */
          <div
            data-aos="fade-up"
            className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-base-300 bg-base-200/40 px-6 py-16 text-center"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-primary/10 text-primary">
              <FiSearch size={30} aria-hidden />
            </span>
            <div>
              <h2 className="text-xl font-bold">No results yet</h2>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-base-content/60">
                Pick a blood group, a district or both, then press{" "}
                <strong>Search</strong>. We will only query the directory when you
                do.
              </p>
            </div>
          </div>
        ) : results && results.length > 0 ? (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-base-content/60">
                <strong className="text-base-content">{results.length}</strong>{" "}
                donor{results.length === 1 ? "" : "s"} found
                {criteria.bloodGroup ? ` · ${criteria.bloodGroup}` : ""}
                {criteria.district ? ` · ${criteria.district}` : ""}
                {criteria.upazila ? ` · ${criteria.upazila}` : ""}
              </p>
              <button type="button" onClick={handlePdf} className="btn btn-outline btn-primary btn-sm">
                <FiDownload aria-hidden /> Download PDF
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((donor) => (
                <article
                  key={donor.id}
                  className="flex h-full flex-col items-center gap-3 rounded-2xl border border-base-300 bg-base-100 px-5 py-6 text-center shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lift"
                >
                  <Avatar src={donor.avatar} name={donor.name} size={64} />

                  <div>
                    <h3 className="text-base font-bold leading-tight">{donor.name}</h3>
                    <p className="mt-0.5 text-xs text-base-content/55">
                      {donor.upazila}, {donor.district}
                    </p>
                  </div>

                  <BloodGroupBadge group={donor.bloodGroup} />

                  <p className="break-all text-xs text-base-content/55">{donor.email}</p>

                  <span className="badge badge-ghost badge-sm capitalize">
                    {donor.role}
                  </span>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-base-300 bg-base-200/40 px-6 py-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-base-300 text-base-content/60">
              <FiUser size={30} aria-hidden />
            </span>
            <div>
              <h2 className="text-xl font-bold">No donors found</h2>
              <p className="mt-1.5 max-w-md text-sm text-base-content/60">
                Nothing matched those filters. Try a wider area or a different
                blood group.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCriteria(EMPTY)}
              className="btn btn-outline btn-primary btn-sm"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {/* Must stay last: AOS only touches the elements above once they are hydrated. */}
      <AosInit />
    </>
  );
}
