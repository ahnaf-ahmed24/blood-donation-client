import type { DonationStatus, Role, UserStatus } from "@/types";

/** Shared badge styling so a status always looks the same everywhere. */

const STATUS_STYLE: Record<DonationStatus, string> = {
  pending: "badge-warning",
  inprogress: "badge-info",
  done: "badge-success",
  canceled: "badge-error",
};

const STATUS_LABEL: Record<DonationStatus, string> = {
  pending: "Pending",
  inprogress: "In progress",
  done: "Done",
  canceled: "Canceled",
};

export function StatusBadge({
  status,
  className = "",
}: {
  status: DonationStatus;
  className?: string;
}) {
  return (
    <span className={`badge badge-sm capitalize ${STATUS_STYLE[status]} ${className}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

const ROLE_STYLE: Record<Role, string> = {
  donor: "badge-ghost",
  volunteer: "badge-info badge-soft",
  admin: "badge-primary badge-soft",
};

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span className={`badge badge-sm capitalize ${ROLE_STYLE[role]}`}>{role}</span>
  );
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <span
      className={`badge badge-sm capitalize ${
        status === "active" ? "badge-success badge-soft" : "badge-error"
      }`}
    >
      {status}
    </span>
  );
}

/** Blood group chip – identical size everywhere it appears. */
export function BloodGroupBadge({
  group,
  size = "md",
}: {
  group: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizing =
    size === "lg"
      ? "h-16 w-16 text-xl"
      : size === "sm"
        ? "h-9 w-9 text-xs"
        : "h-12 w-12 text-sm";
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl bg-primary font-extrabold text-primary-content ${sizing}`}
      aria-label={`Blood group ${group}`}
    >
      {group || "?"}
    </span>
  );
}

export default StatusBadge;
