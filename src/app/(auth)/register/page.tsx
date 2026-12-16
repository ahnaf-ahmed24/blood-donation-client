"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FiCamera, FiLock, FiMail, FiUser } from "react-icons/fi";
import { BLOOD_GROUPS, signUpDonor } from "@/lib/auth-client";
import { getAccessToken } from "@/lib/token";
import { districtNames, upazilaNamesFor } from "@/lib/locations";
import { generateAvatar, imageBbConfigured, uploadAvatar } from "@/lib/upload";
import { useAuth } from "@/context/AuthContext";

type Field =
  | "name"
  | "email"
  | "password"
  | "confirm"
  | "bloodGroup"
  | "district"
  | "upazila";

const EMPTY: Record<Field, string> = {
  name: "",
  email: "",
  password: "",
  confirm: "",
  bloodGroup: "",
  district: "",
  upazila: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  const [form, setForm] = useState<Record<Field, string>>(EMPTY);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  // Already signed in → straight to the dashboard.
  useEffect(() => {
    if (!isLoading && isAuthenticated) router.replace("/dashboard");
  }, [isLoading, isAuthenticated, router]);

  const upazilaOptions = useMemo(
    () => upazilaNamesFor(form.district),
    [form.district]
  );

  function update(field: Field, value: string) {
    setForm((current) => {
      const next = { ...current, [field]: value };
      // District change invalidates the chosen upazila.
      if (field === "district") next.upazila = "";
      return next;
    });
  }

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB");
      return;
    }
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;

    if (form.password !== form.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setSubmitting(true);
    try {
      // 1. avatar → ImageBB (falls back to a generated avatar without a key)
      let avatar = "";
      if (avatarFile) {
        avatar = await uploadAvatar(avatarFile, form.name, () =>
          generateAvatar(form.name)
        );
      } else {
        avatar = generateAvatar(form.name);
      }

      // 2. BetterAuth signup – role/status are server defaulted to donor/active
      const { error } = await signUpDonor({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
        avatar,
      });

      if (error) {
        toast.error(error.message ?? "Could not create the account");
        return;
      }

      await getAccessToken(true);
      toast.success("Account created – welcome to LifeLink!");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not create the account"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-lift sm:p-9">
      <div className="mb-7 text-center">
        <span className="badge badge-primary badge-outline mb-3">
          Donor registration
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Become a blood donor
        </h1>
        <p className="mt-2 text-sm text-base-content/65">
          One profile puts you one tap away from someone who needs your blood
          group. Default role: <strong>donor</strong>.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* avatar */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-dashed border-primary/40 bg-base-200">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt="Avatar preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center text-3xl">
                <FiUser aria-hidden className="text-base-content/40" />
              </div>
            )}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <label className="btn btn-outline btn-primary btn-sm gap-2">
              <FiCamera aria-hidden />
              Choose photo
              <input
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="hidden"
              />
            </label>
            <p className="mt-2 text-xs leading-relaxed text-base-content/55">
              {imageBbConfigured()
                ? "Uploaded to ImageBB and stored on your profile."
                : "ImageBB key not set – a generated avatar will be used instead."}
            </p>
          </div>
        </div>

        {/* name + email */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control">
            <span className="label-text mb-1.5 font-medium">
              Full name <span className="text-error">*</span>
            </span>
            <span className="relative block">
              <FiUser
                aria-hidden
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
              />
              <input
                type="text"
                required
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Jane Doe"
                className="input input-bordered w-full pl-10"
              />
            </span>
          </label>

          <label className="form-control">
            <span className="label-text mb-1.5 font-medium">
              Email <span className="text-error">*</span>
            </span>
            <span className="relative block">
              <FiMail
                aria-hidden
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
              />
              <input
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                placeholder="you@example.com"
                className="input input-bordered w-full pl-10"
              />
            </span>
          </label>
        </div>

        {/* blood group */}
        <fieldset>
          <legend className="label-text mb-2 font-medium">
            Blood group <span className="text-error">*</span>
          </legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {BLOOD_GROUPS.map((group) => (
              <label key={group} className="cursor-pointer">
                <input
                  type="radio"
                  name="bloodGroup"
                  value={group}
                  checked={form.bloodGroup === group}
                  onChange={(event) => update("bloodGroup", event.target.value)}
                  className="peer sr-only"
                  required
                />
                <span className="block rounded-lg border border-base-300 py-2.5 text-center text-sm font-bold transition-all peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-content hover:border-primary/50">
                  {group}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* district + upazila */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control">
            <span className="label-text mb-1.5 font-medium">
              District <span className="text-error">*</span>
            </span>
            <select
              required
              value={form.district}
              onChange={(event) => update("district", event.target.value)}
              className="select select-bordered w-full"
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
            <span className="label-text mb-1.5 font-medium">
              Upazila <span className="text-error">*</span>
            </span>
            <select
              required
              disabled={!form.district}
              value={form.upazila}
              onChange={(event) => update("upazila", event.target.value)}
              className="select select-bordered w-full disabled:opacity-60"
            >
              <option value="">
                {form.district ? "Select upazila" : "Choose a district first"}
              </option>
              {upazilaOptions.map((upazila) => (
                <option key={upazila} value={upazila}>
                  {upazila}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* password */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control">
            <span className="label-text mb-1.5 font-medium">
              Password <span className="text-error">*</span>
            </span>
            <span className="relative block">
              <FiLock
                aria-hidden
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
              />
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={form.password}
                onChange={(event) => update("password", event.target.value)}
                placeholder="Min. 6 characters"
                className="input input-bordered w-full pl-10"
              />
            </span>
          </label>

          <label className="form-control">
            <span className="label-text mb-1.5 font-medium">
              Confirm password <span className="text-error">*</span>
            </span>
            <span className="relative block">
              <FiLock
                aria-hidden
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
              />
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={form.confirm}
                onChange={(event) => update("confirm", event.target.value)}
                placeholder="Repeat the password"
                className="input input-bordered w-full pl-10"
              />
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full"
        >
          {submitting && <span className="loading loading-spinner loading-sm" />}
          {submitting ? "Creating account…" : "Create donor account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-base-content/65">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
