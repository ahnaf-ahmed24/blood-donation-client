import MyRequests from "./my-requests";

/**
 * Auth-gated route: Requests are fetched with the signed-in user's token, so this segment is
 * allowed to block a navigation until the session is known.
 *
 * `instant = false` opts the segment out of instant-navigation
 * validation - there is no meaningful static shell behind a session
 * check, so the segment is allowed to render on demand.
 */
export const instant = false;

export default function Page() {
  return <MyRequests />;
}
