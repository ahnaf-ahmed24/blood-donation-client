import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { BloodGroupBadge, StatusBadge } from "@/components/Badges";
import { formatDate, formatTime, timeAgo } from "@/lib/format";
import type { DonationRequest } from "@/types";

interface Props {
  requests: DonationRequest[];
  emptyAction?: React.ReactNode;
  rowActions?: (request: DonationRequest) => React.ReactNode;
}

/**
 * Compact donation-request table used on the dashboard homes.
 * Rows keep a fixed rhythm so the card height stays identical.
 */
export default function RequestTable({ requests, emptyAction, rowActions }: Props) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-soft">
      <table className="table">
        <thead>
          <tr className="text-xs uppercase tracking-wider text-base-content/60">
            <th>Recipient</th>
            <th>Blood</th>
            <th>Location</th>
            <th>Date &amp; time</th>
            <th>Status</th>
            <th>Donor</th>
            <th className="text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request.id} className="hover">
              <td>
                <p className="font-semibold">{request.recipientName}</p>
                <p className="text-xs text-base-content/50">{request.hospitalName}</p>
              </td>
              <td>
                <BloodGroupBadge group={request.bloodGroup} size="sm" />
              </td>
              <td className="text-sm">
                {request.recipientUpazila}
                <span className="block text-xs text-base-content/50">
                  {request.recipientDistrict}
                </span>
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
              <td className="text-sm">
                {request.donorName ? (
                  <>
                    <p className="font-semibold">{request.donorName}</p>
                    <p className="block text-xs text-base-content/50">
                      {request.donorEmail}
                    </p>
                  </>
                ) : (
                  <span className="text-xs text-base-content/40">
                    {request.status === "pending" ? "No donor yet" : "—"}
                  </span>
                )}
              </td>
              <td className="text-right">
                {rowActions ? (
                  rowActions(request)
                ) : (
                  <Link
                    href={`/donation-requests/${request.id}`}
                    className="btn btn-ghost btn-primary btn-xs"
                  >
                    View <FiArrowRight size={12} aria-hidden />
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {requests.length === 0 && emptyAction && (
        <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
          <p className="text-sm text-base-content/60">Nothing to show here yet.</p>
          {emptyAction}
        </div>
      )}

      {requests.length > 0 && (
        <div className="border-t border-base-200 px-5 py-2.5 text-right text-xs text-base-content/45">
          Showing {requests.length} of {requests.length} · updated{" "}
          {timeAgo(requests[0]?.createdAt)}
        </div>
      )}
    </div>
  );
}
