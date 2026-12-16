"use client";

import { useCallback, useEffect, useState } from "react";
import { FiMoreVertical, FiSearch, FiShield } from "react-icons/fi";
import toast from "react-hot-toast";
import RequireAuth from "@/components/RequireAuth";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import PageLoader from "@/components/PageLoader";
import Pagination from "@/components/Pagination";
import Avatar from "@/components/Avatar";
import { RoleBadge, UserStatusBadge } from "@/components/Badges";
import { getJsonWithMeta, patchJson, apiErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import type { PageMeta, Role, UserRow, UserStatus } from "@/types";

const LIMIT = 10;

type StatusFilter = UserStatus | "";
type RoleFilter = Role | "";

function AllUsers() {
  const { profile } = useAuth();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("");
  const [role, setRole] = useState<RoleFilter>("");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
      if (status) query.set("status", status);
      if (role) query.set("role", role);
      if (search.trim()) query.set("search", search.trim());

      const result = await getJsonWithMeta<UserRow[]>(
        `/users?${query.toString()}`
      );
      setUsers(result.data ?? []);
      setMeta(result.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, status, role, search]);

  // Debounce the text search so we do not hammer the API.
  useEffect(() => {
    const timer = setTimeout(() => void load(), search ? 400 : 0);
    return () => clearTimeout(timer);
  }, [load, search]);

  function applyFilter(patch: Partial<{ status: StatusFilter; role: RoleFilter }>) {
    if (patch.status !== undefined) setStatus(patch.status);
    if (patch.role !== undefined) setRole(patch.role);
    setPage(1);
  }

  async function updateUser(id: string, patch: { status?: UserStatus; role?: Role }) {
    setUpdating(id);
    try {
      await patchJson<UserRow>(`/users/${id}`, patch);
      toast.success(
        patch.status
          ? `User ${patch.status === "blocked" ? "blocked" : "unblocked"}`
          : `Role changed to ${patch.role}`
      );
      void load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setUpdating("");
    }
  }

  return (
    <>
      <DashboardHeader
        title="All users"
        description="Search, filter and manage every account on the platform. Changes apply immediately – the API re-reads the role on each request."
        actions={
          <span className="badge badge-ghost">
            {meta ? `${meta.total} users` : "…"}
          </span>
        }
      />

      {/* filters */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <FiSearch
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email…"
            className="input input-bordered w-full pl-10"
            aria-label="Search users"
          />
        </label>

        <select
          value={status}
          onChange={(event) => applyFilter({ status: event.target.value as StatusFilter })}
          className="select select-bordered w-full lg:w-44"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>

        <select
          value={role}
          onChange={(event) => applyFilter({ role: event.target.value as RoleFilter })}
          className="select select-bordered w-full lg:w-44"
          aria-label="Filter by role"
        >
          <option value="">All roles</option>
          <option value="donor">Donor</option>
          <option value="volunteer">Volunteer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {loading ? (
        <PageLoader label="Loading users…" />
      ) : error ? (
        <div className="rounded-2xl border border-error/30 bg-error/5 p-8 text-center">
          <p className="font-semibold text-error">{error}</p>
          <button type="button" onClick={() => void load()} className="btn btn-primary btn-sm mt-4">
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-soft">
            <table className="table">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-base-content/60">
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Blood group</th>
                  <th>Location</th>
                  <th>Joined</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isSelf = user.id === profile?.id;
                  const busy = updating === user.id;
                  return (
                    <tr key={user.id} className="hover">
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar src={user.avatar} name={user.name} size={40} />
                          <div className="min-w-0">
                            <p className="truncate font-semibold">
                              {user.name}
                              {isSelf && (
                                <span className="ml-1.5 text-xs font-normal text-base-content/45">
                                  (you)
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-base-content/50">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <RoleBadge role={user.role} />
                      </td>
                      <td>
                        <UserStatusBadge status={user.status} />
                      </td>
                      <td className="font-bold text-primary">{user.bloodGroup}</td>
                      <td className="text-sm">
                        {user.upazila}
                        <span className="block text-xs text-base-content/50">
                          {user.district}
                        </span>
                      </td>
                      <td className="text-sm">{formatDate(user.createdAt)}</td>
                      <td>
                        <div className="flex items-center justify-end gap-2">
                          {/* 3-dot menu */}
                          <div className="dropdown dropdown-end">
                            <button
                              type="button"
                              tabIndex={0}
                              disabled={busy || isSelf}
                              aria-label={`Actions for ${user.name}`}
                              className={`btn btn-ghost btn-sm btn-square ${
                                busy ? "loading loading-spinner" : ""
                              }`}
                            >
                              {!busy && <FiMoreVertical aria-hidden />}
                            </button>
                            <ul
                              tabIndex={0}
                              className="menu dropdown-content z-20 mt-2 w-52 rounded-box border border-base-300 bg-base-100 p-2 shadow-lift"
                            >
                              <li className="menu-title px-3 py-1.5">Change status</li>
                              <li>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    void updateUser(user.id, {
                                      status:
                                        user.status === "blocked" ? "active" : "blocked",
                                    })
                                  }
                                  className={user.status === "blocked" ? "text-success" : "text-error"}
                                >
                                  {user.status === "blocked" ? "Unblock user" : "Block user"}
                                </button>
                              </li>

                              <li className="menu-title px-3 py-1.5">Change role</li>
                              {(["donor", "volunteer", "admin"] as Role[]).map((target) => (
                                <li key={target}>
                                  <button
                                    type="button"
                                    disabled={busy || user.role === target}
                                    onClick={() => void updateUser(user.id, { role: target })}
                                    className="flex items-center justify-between"
                                  >
                                    Make {target}
                                    {user.role === target && (
                                      <FiShield size={13} aria-hidden className="text-primary" />
                                    )}
                                  </button>
                                </li>
                              ))}

                              {isSelf && (
                                <li className="px-3 py-1.5 text-xs text-base-content/45">
                                  You cannot change your own account here.
                                </li>
                              )}
                            </ul>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {users.length === 0 && (
              <div className="px-6 py-10 text-center text-sm text-base-content/60">
                No users match these filters.
              </div>
            )}
          </div>

          <Pagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 1}
            onChange={setPage}
            summary={
              meta && meta.total > 0
                ? `${(meta.page - 1) * meta.limit + 1}–${Math.min(
                    meta.page * meta.limit,
                    meta.total
                  )} of ${meta.total}`
                : undefined
            }
          />
        </>
      )}
    </>
  );
}

/** Admin-only – RequireAuth enforces the role whitelist. */
export default function AllUsersPage() {
  return (
    <RequireAuth roles={["admin"]}>
      <AllUsers />
    </RequireAuth>
  );
}
