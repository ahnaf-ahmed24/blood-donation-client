import Link from "next/link";
import { FiClock, FiMapPin, FiUser } from "react-icons/fi";
import { BloodGroupBadge, StatusBadge } from "@/components/Badges";
import { formatDate, formatTime } from "@/lib/format";
import type { DonationRequest } from "@/types";

interface Props {
  request: DonationRequest;
  /** Where the card links to (defaults to the private details page). */
  href?: string;
  actions?: React.ReactNode;
  className?: string;
}

/**
 * One donation request card – equal height and equal width inside any grid,
 * same rhythm on the public directory, search results and dashboards.
 */
export default function RequestCard({ request, href, actions, className = "" }: Props) {
  const link = href ?? `/donation-requests/${request.id}`;

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lift ${className}`}
    >
      {/* header strip */}
      <div className="flex items-center gap-3 border-b border-base-200 bg-base-200/60 px-5 py-4">
        <BloodGroupBadge group={request.bloodGroup} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold leading-tight">
            {request.recipientName}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-base-content/60">
            <FiMapPin aria-hidden className="shrink-0" />
            {request.recipientUpazila}, {request.recipientDistrict}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>

      {/* body */}
      <div className="flex flex-1 flex-col gap-3 px-5 py-4">
        <dl className="grid gap-2.5 text-sm">
          <div className="flex items-start justify-between gap-3">
            <dt className="flex items-center gap-1.5 text-base-content/55">
              <FiUser aria-hidden /> Hospital
            </dt>
            <dd className="min-w-0 text-right font-medium">{request.hospitalName}</dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="flex items-center gap-1.5 text-base-content/55">
              <FiClock aria-hidden /> Donation date
            </dt>
            <dd className="text-right font-medium">
              {formatDate(request.donationDate)} · {formatTime(request.donationTime)}
            </dd>
          </div>
        </dl>

        {request.requestMessage && (
          <p className="line-clamp-2 rounded-lg bg-base-200/70 px-3 py-2 text-xs leading-relaxed text-base-content/65">
            {request.requestMessage}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <span className="text-xs text-base-content/45">
            {request.donorName ? (
              <>
                Donor: <strong className="text-base-content/70">{request.donorName}</strong>
              </>
            ) : (
              "No donor confirmed yet"
            )}
          </span>
          {actions ?? (
            <Link href={link} className="btn btn-primary btn-sm">
              Details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
