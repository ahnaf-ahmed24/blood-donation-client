"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FiSave } from "react-icons/fi";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import Avatar from "@/components/Avatar";
import { postJson, patchJson, apiErrorMessage } from "@/lib/api";
import { districtNames, upazilaNamesFor } from "@/lib/locations";
import { useAuth } from "@/context/AuthContext";
import { BLOOD_GROUPS } from "@/types";
import type { DonationRequest } from "@/types";

export interface RequestFormValues {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddressLine: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
}

const EMPTY: RequestFormValues = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddressLine: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

interface Props {
  mode: "create" | "edit";
  initial?: DonationRequest;
}

/**
 * Shared create / edit form for a donation request.
 *  - requester name & email are read-only (server derived from the JWT)
 *  - status always starts as `pending` and is never posted from the client
 *  - blocked accounts are refused by the API (`requireStatus("active")`)
 */
export default function RequestForm({ mode, initial }: Props) {
  const router = useRouter();
  const { profile, refreshProfile } = useAuth();

  const [form, setForm] = useState<RequestFormValues>(() =>
    initial
      ? {
          recipientName: initial.recipientName,
          recipientDistrict: initial.recipientDistrict,
          recipientUpazila: initial.recipientUpazila,
          hospitalName: initial.hospitalName,
          fullAddressLine: initial.fullAddressLine,
          bloodGroup: initial.bloodGroup,
          donationDate: (initial.donationDate ?? "").slice(0, 10),
          donationTime: initial.donationTime,
          requestMessage: initial.requestMessage,
        }
      : EMPTY
  );
  const [submitting, setSubmitting] = useState(false);

  const upazilaOptions = useMemo(
    () => upazilaNamesFor(form.recipientDistrict),
    [form.recipientDistrict]
  );

  function update(field: keyof RequestFormValues, value: string) {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === "recipientDistrict") next.recipientUpazila = "";
      return next;
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting || !profile) return;

    setSubmitting(true);
    try {
      if (mode === "create") {
        const created = await postJson<DonationRequest>("/donation-requests", form);
        toast.success("Donation request created");
        router.push(`/donation-requests/${created.id}`);
      } else if (initial) {
        await patchJson<DonationRequest>(`/donation-requests/${initial.id}`, form);
        toast.success("Donation request updated");
        router.push(`/donation-requests/${initial.id}`);
      }
      router.refresh();
    } catch (error) {
      toast.error(apiErrorMessage(error));
      // A blocked account is rejected here – refresh so the sidebar shows it.
      void refreshProfile();
    } finally {
      setSubmitting(false);
    }
  }

  const blocked = profile?.status === "blocked";

  return (
    <>
      <DashboardHeader
        title={mode === "create" ? "Create donation request" : "Edit donation request"}
        description="Fill in the recipient and hospital details. The request starts as Pending so donors can respond."
        actions={
          <Link
            href={
              mode === "create"
                ? "/dashboard/my-donation-requests"
                : `/donation-requests/${initial?.id ?? ""}`
            }
            className="btn btn-ghost btn-sm"
          >
            Cancel
          </Link>
        }
      />

      {blocked && (
        <div className="mb-5 rounded-2xl border border-error/30 bg-error/5 px-5 py-4">
          <p className="text-sm font-semibold text-error">
            Your account is blocked
          </p>
          <p className="mt-1 text-sm text-base-content/65">
            Blocked accounts cannot create or edit donation requests. Contact an
            administrator to restore your access.
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 lg:grid-cols-[1fr_20rem]"
        aria-disabled={blocked}
      >
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft sm:p-6">
          {/* requester – read only */}
          <fieldset className="mb-6 rounded-xl border border-base-300 bg-base-200/60 p-4">
            <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-base-content/50">
              Requester (read only)
            </legend>
            <div className="flex items-center gap-3">
              <Avatar src={profile?.avatar} name={profile?.name ?? ""} size={44} />
              <div className="min-w-0">
                <input
                  type="text"
                  value={profile?.name ?? ""}
                  readOnly
                  disabled
                  className="input input-sm input-ghost w-full max-w-xs cursor-not-allowed px-0 font-semibold focus:outline-none"
                  aria-label="Requester name"
                />
                <input
                  type="email"
                  value={profile?.email ?? ""}
                  readOnly
                  disabled
                  className="input input-sm input-ghost w-full max-w-sm cursor-not-allowed px-0 text-xs text-base-content/60 focus:outline-none"
                  aria-label="Requester email"
                />
              </div>
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">
                Recipient name <span className="text-error">*</span>
              </span>
              <input
                type="text"
                required
                value={form.recipientName}
                onChange={(event) => update("recipientName", event.target.value)}
                placeholder="Who needs the blood?"
                className="input input-bordered w-full"
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">
                Hospital name <span className="text-error">*</span>
              </span>
              <input
                type="text"
                required
                value={form.hospitalName}
                onChange={(event) => update("hospitalName", event.target.value)}
                placeholder="e.g. Dhaka Medical College Hospital"
                className="input input-bordered w-full"
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">
                District <span className="text-error">*</span>
              </span>
              <select
                required
                value={form.recipientDistrict}
                onChange={(event) => update("recipientDistrict", event.target.value)}
                className="select select-bordered w-full"
              >
                <option value="">Select district</option>
                {districtNames.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">
                Upazila <span className="text-error">*</span>
              </span>
              <select
                required
                disabled={!form.recipientDistrict}
                value={form.recipientUpazila}
                onChange={(event) => update("recipientUpazila", event.target.value)}
                className="select select-bordered w-full disabled:opacity-60"
              >
                <option value="">
                  {form.recipientDistrict ? "Select upazila" : "Choose a district first"}
                </option>
                {upazilaOptions.map((upazila) => (
                  <option key={upazila} value={upazila}>
                    {upazila}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-control sm:col-span-2">
              <span className="label-text mb-1.5 font-medium">
                Full address line <span className="text-error">*</span>
              </span>
              <input
                type="text"
                required
                value={form.fullAddressLine}
                onChange={(event) => update("fullAddressLine", event.target.value)}
                placeholder="Ward, road, area"
                className="input input-bordered w-full"
              />
            </label>
          </div>

          {/* blood group */}
          <fieldset className="mt-5">
            <legend className="label-text mb-2 font-medium">
              Blood group <span className="text-error">*</span>
            </legend>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {BLOOD_GROUPS.map((group) => (
                <label key={group} className="cursor-pointer">
                  <input
                    type="radio"
                    name="bloodGroup"
                    value={group}
                    checked={form.bloodGroup === group}
                    onChange={(event) => update("bloodGroup", event.target.value)}
                    className="peer sr-only"
                    required
                  />
                  <span className="block rounded-lg border border-base-300 py-2.5 text-center text-sm font-bold transition-all peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-content hover:border-primary/50">
                    {group}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">
                Donation date <span className="text-error">*</span>
              </span>
              <input
                type="date"
                required
                value={form.donationDate}
                onChange={(event) => update("donationDate", event.target.value)}
                className="input input-bordered w-full"
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">
                Donation time <span className="text-error">*</span>
              </span>
              <input
                type="time"
                required
                value={form.donationTime}
                onChange={(event) => update("donationTime", event.target.value)}
                className="input input-bordered w-full"
              />
            </label>
          </div>

          <label className="form-control mt-4">
            <span className="label-text mb-1.5 font-medium">
              Message <span className="text-error">*</span>
            </span>
            <textarea
              required
              minLength={10}
              className="textarea textarea-bordered h-32 w-full resize-y"
              placeholder="Why is the blood needed? Any detail that helps a donor decide."
              value={form.requestMessage}
              onChange={(event) => update("requestMessage", event.target.value)}
            />
          </label>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting || blocked}
              className="btn btn-primary"
            >
              {submitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <FiSave aria-hidden />
              )}
              {submitting
                ? "Saving…"
                : mode === "create"
                  ? "Create request"
                  : "Save changes"}
            </button>
            <span className="text-xs text-base-content/50">
              Status will be <strong>Pending</strong> until a donor confirms.
            </span>
          </div>
        </div>

        {/* side hints */}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-base-content/50">
              What happens next
            </h3>
            <ol className="mt-3 space-y-2.5 text-sm text-base-content/65">
              <li>1. Your request appears in the public directory as Pending.</li>
              <li>2. Matching donors confirm – status becomes In progress.</li>
              <li>3. You (or a volunteer) mark it Done once the donation happens.</li>
            </ol>
          </div>

          <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5">
            <h3 className="text-sm font-semibold text-primary">Tips</h3>
            <ul className="mt-2 space-y-2 text-xs leading-relaxed text-base-content/65">
              <li>• Post at least 24 hours before the donation is needed.</li>
              <li>• Double-check the hospital name and address.</li>
              <li>• Keep your phone reachable after a donor accepts.</li>
            </ul>
          </div>
        </aside>
      </form>
    </>
  );
}
