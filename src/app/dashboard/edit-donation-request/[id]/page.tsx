"use client";

import { use } from "react";
import RequireAuth from "@/components/RequireAuth";
import RequestForm from "@/components/dashboard/RequestForm";
import PageLoader from "@/components/PageLoader";
import { useCallback, useEffect, useState } from "react";
import { getJson } from "@/lib/api";
import type { DonationRequest } from "@/types";

function EditForm({ id }: { id: string }) {
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await getJson<DonationRequest>(`/donation-requests/${id}`);
      setRequest(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load this request");
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <div className="rounded-2xl border border-error/30 bg-error/5 p-8 text-center">
        <p className="font-semibold text-error">{error}</p>
      </div>
    );
  }

  if (!request) return <PageLoader label="Loading request…" />;

  return <RequestForm mode="edit" initial={request} />;
}

/** Owner / admin / volunteer edit screen for one donation request. */
export default function EditDonationRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  return (
    <RequireAuth>
      <EditForm id={id} />
    </RequireAuth>
  );
}
