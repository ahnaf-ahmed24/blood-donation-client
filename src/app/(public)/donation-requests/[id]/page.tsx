import RequestDetails from "./request-details";

/**
 * The request details page is private: RequireAuth resolves the BetterAuth
 * session and the Express API authorises the JWT before anything renders, so
 * there is no useful static shell to prerender. `instant = false` opts the
 * segment out of instant-navigation validation and lets it render per request.
 */
export const instant = false;

export default async function RequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RequestDetails id={id} />;
}
