"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { FiCamera, FiEdit3, FiMail, FiSave, FiX } from "react-icons/fi";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import Avatar from "@/components/Avatar";
import { BloodGroupBadge, RoleBadge, UserStatusBadge } from "@/components/Badges";
import { patchJson, apiErrorMessage } from "@/lib/api";
import { districtNames, upazilaNamesFor } from "@/lib/locations";
import { formatDate } from "@/lib/format";
import { imageBbConfigured, uploadAvatar } from "@/lib/upload";
import { useAuth } from "@/context/AuthContext";
import { BLOOD_GROUPS } from "@/types";
import type { Profile } from "@/types";

type Editable = Pick<
  Profile,
  "name" | "bloodGroup" | "district" | "upazila" | "avatar"
>;

function toEditable(profile: Profile | null): Editable {
  return {
    name: profile?.name ?? "",
    bloodGroup: profile?.bloodGroup ?? "",
    district: profile?.district ?? "",
    upazila: profile?.upazila ?? "",
    avatar: profile?.avatar ?? "",
  };
}

export default function ProfilePage() {
  const { profile, refreshProfile } = useAuth();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Editable>(() => toEditable(profile));
  const [seededFrom, setSeededFrom] = useState(profile);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);

  // Re-seed the form whenever the authoritative profile arrives or changes.
  // This uses React's "adjust state during render" pattern instead of an
  // effect, so the copy never goes stale and no post-commit sync is needed.
  if (seededFrom !== profile) {
    setSeededFrom(profile);
    setForm(toEditable(profile));
  }

  const upazilaOptions = upazilaNamesFor(form.district);

  function update(field: keyof Editable, value: string) {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === "district") next.upazila = "";
      return next;
    });
  }

  function cancel() {
    if (!profile) return;
    setForm(toEditable(profile));
    setAvatarFile(null);
    setPreview("");
    setEditing(false);
  }

  function pickFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB");
      return;
    }
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (saving || !profile) return;

    setSaving(true);
    try {
      let avatar = form.avatar;
      if (avatarFile) {
        if (imageBbConfigured()) {
          avatar = await uploadAvatar(avatarFile, form.name);
        } else {
          // No ImageBB key → keep the avatar already stored on the account.
          toast("ImageBB key not set – keeping your current photo", { icon: "ℹ️" });
        }
      }

      await patchJson<Profile>("/users/me", {
        name: form.name.trim(),
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
        avatar,
      });

      await refreshProfile();
      setAvatarFile(null);
      setPreview("");
      setEditing(false);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  if (!profile) {
    return <p className="text-sm text-base-content/60">Loading profile…</p>;
  }

  const shownAvatar = preview || form.avatar;

  return (
    <>
      <DashboardHeader
        title="My profile"
        description="Your donor card as the platform stores it. Email is your login and can never be edited."
        actions={
          editing ? (
            <>
              <button type="button" onClick={cancel} className="btn btn-ghost btn-sm">
                <FiX aria-hidden /> Cancel
              </button>
              <button
                type="submit"
                form="profile-form"
                disabled={saving}
                className="btn btn-primary btn-sm"
              >
                {saving ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  <FiSave aria-hidden />
                )}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="btn btn-primary btn-sm"
            >
              <FiEdit3 aria-hidden /> Edit profile
            </button>
          )
        }
      />

      <form
        id="profile-form"
        onSubmit={save}
        className="grid gap-6 lg:grid-cols-[1fr_20rem]"
      >
        {/* main card */}
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft sm:p-6">
          {/* avatar row */}
          <div className="flex flex-col items-center gap-5 border-b border-base-200 pb-5 sm:flex-row">
            <div className="relative">
              <Avatar src={shownAvatar} name={form.name || profile.name} size={96} />
              {editing && (
                <label
                  className="absolute -bottom-1 -right-1 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-primary text-primary-content shadow-soft"
                  title="Change photo"
                >
                  <FiCamera size={16} aria-hidden />
                  <input type="file" accept="image/*" onChange={pickFile} className="hidden" />
                </label>
              )}
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <h2 className="text-xl font-extrabold">{form.name || profile.name}</h2>
              <p className="mt-0.5 break-all text-sm text-base-content/60">
                {profile.email}
              </p>
              <div className="mt-2.5 flex flex-wrap justify-center gap-2 sm:justify-start">
                <RoleBadge role={profile.role} />
                <UserStatusBadge status={profile.status} />
                <BloodGroupBadge group={profile.bloodGroup} size="sm" />
              </div>
              {!imageBbConfigured() && editing && (
                <p className="mt-2 text-xs text-base-content/50">
                  ImageBB key not set – photo changes keep the current avatar.
                </p>
              )}
            </div>
          </div>

          {/* fields */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">Full name</span>
              <input
                type="text"
                value={form.name}
                disabled={!editing}
                onChange={(event) => update("name", event.target.value)}
                className="input input-bordered w-full disabled:bg-base-200/60 disabled:text-base-content/70"
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">Email</span>
              <span className="relative block">
                <FiMail
                  aria-hidden
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
                />
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  readOnly
                  title="Email can never be changed"
                  className="input input-bordered w-full cursor-not-allowed bg-base-200/60 pl-10 text-base-content/70"
                />
              </span>
              <span className="mt-1.5 text-[0.7rem] text-base-content/45">
                Locked – this is your sign-in identity.
              </span>
            </label>

            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">Blood group</span>
              <select
                value={form.bloodGroup}
                disabled={!editing}
                onChange={(event) => update("bloodGroup", event.target.value)}
                className="select select-bordered w-full disabled:bg-base-200/60 disabled:text-base-content/70"
              >
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">District</span>
              <select
                value={form.district}
                disabled={!editing}
                onChange={(event) => update("district", event.target.value)}
                className="select select-bordered w-full disabled:bg-base-200/60 disabled:text-base-content/70"
              >
                <option value="">Select district</option>
                {districtNames.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">Upazila</span>
              <select
                value={form.upazila}
                disabled={!editing || !form.district}
                onChange={(event) => update("upazila", event.target.value)}
                className="select select-bordered w-full disabled:bg-base-200/60 disabled:text-base-content/70"
              >
                <option value="">Select upazila</option>
                {upazilaOptions.map((upazila) => (
                  <option key={upazila} value={upazila}>
                    {upazila}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {editing && (
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={cancel} className="btn btn-ghost">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving && <span className="loading loading-spinner loading-sm" />}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          )}
        </div>

        {/* side card */}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-base-content/50">
              Donor card
            </h3>
            <div className="mt-3 flex items-center gap-3">
              <BloodGroupBadge group={profile.bloodGroup} size="lg" />
              <div className="min-w-0">
                <p className="truncate font-bold">{profile.name}</p>
                <p className="truncate text-xs text-base-content/55">
                  {profile.upazila}, {profile.district}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-base-content/55">
              Your contact details stay private until you accept a donation
              request.
            </p>
          </div>

          <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-base-content/50">
              Account
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-base-content/55">Role</dt>
                <dd className="font-medium capitalize">{profile.role}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-base-content/55">Status</dt>
                <dd className="font-medium capitalize">{profile.status}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-base-content/55">Member since</dt>
                <dd className="font-medium">{formatDate(profile.createdAt)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </form>
    </>
  );
}
