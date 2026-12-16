import EditDonationRequest from "./edit-request";

/**
 * Editing is gated by RequireAuth and the request is loaded from the JWT
 * protected API, so the route renders per request rather than prerendering.
 */
export const instant = false;

export default async function EditDonationRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditDonationRequest id={id} />;
}
