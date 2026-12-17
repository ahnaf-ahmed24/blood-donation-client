import ProfileView from "./profile-view";

/**
 * Auth-gated route: Profile data comes from the JWT protected API after the session resolves,
 * so this segment is allowed to block a navigation.
 *
 * `instant = false` opts the segment out of instant-navigation
 * validation - there is no meaningful static shell behind a session
 * check, so the segment is allowed to render on demand.
 */
export const instant = false;

export default function Page() {
  return <ProfileView />;
}
