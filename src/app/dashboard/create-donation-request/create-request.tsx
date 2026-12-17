"use client";

import RequireAuth from "@/components/RequireAuth";
import RequestForm from "@/components/dashboard/RequestForm";

/**
 * Create a donation request (any active signed-in role).
 * Blocked accounts are rejected by the API and the form shows a notice.
 */
export default function CreateDonationRequestPage() {
  return (
    <RequireAuth>
      <RequestForm mode="create" />
    </RequireAuth>
  );
}
