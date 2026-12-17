import AllUsers from "./all-users";

/**
 * Auth-gated route: The admin directory is only reachable with an admin JWT, so this segment
 * is allowed to block a navigation.
 *
 * `instant = false` opts the segment out of instant-navigation
 * validation - there is no meaningful static shell behind a session
 * check, so the segment is allowed to render on demand.
 */
export const instant = false;

export default function Page() {
  return <AllUsers />;
}
