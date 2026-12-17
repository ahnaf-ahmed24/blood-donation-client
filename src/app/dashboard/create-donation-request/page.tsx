import CreateRequest from "./create-request";

/**
 * Auth-gated route: Creating a request requires a live session and an active account, so this
 * segment is allowed to block a navigation.
 *
 * `instant = false` opts the segment out of instant-navigation
 * validation - there is no meaningful static shell behind a session
 * check, so the segment is allowed to render on demand.
 */
export const instant = false;

export default function Page() {
  return <CreateRequest />;
}
