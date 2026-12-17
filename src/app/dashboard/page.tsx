import DashboardHome from "./dashboard-home";

/**
 * Auth-gated route: The dashboard home waits on AuthContext before it can render, so the
 * segment is allowed to block a navigation while the session resolves.
 *
 * `instant = false` opts the segment out of instant-navigation
 * validation - there is no meaningful static shell behind a session
 * check, so the segment is allowed to render on demand.
 */
export const instant = false;

export default function Page() {
  return <DashboardHome />;
}
