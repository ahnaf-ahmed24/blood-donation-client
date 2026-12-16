"use client";

/**
 * Avatar upload helper.
 *
 * Primary path: ImageBB (`NEXT_PUBLIC_IMGBB_API_KEY`) — the brief requires
 * ImageBB for the registration avatar.
 * Fallback path: when no key is configured the helper returns a locally
 * generated SVG data-URI so registration still works end to end.
 */

const IMGBB_ENDPOINT = "https://api.imgbb.com/1/upload";

const PALETTE = [
  "#dc2626",
  "#0f766e",
  "#1d4ed8",
  "#7c3aed",
  "#b45309",
  "#047857",
  "#be123c",
  "#0369a1",
];

/** Deterministic colour from a string so an avatar is stable per user. */
function colorFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/**
 * Generated fallback avatar (no network, no key required).
 * Uses a data-URI so it can be stored directly in the user document.
 */
export function generateAvatar(name: string): string {
  const initials = initialsFor(name);
  const fill = colorFor(name || "lifelink");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">` +
    `<rect width="240" height="240" rx="120" fill="${fill}"/>` +
    `<text x="120" y="120" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" ` +
    `font-size="96" font-weight="700" text-anchor="middle" dominant-baseline="central">${initials}</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** True when ImageBB credentials are available in this build. */
export function imageBbConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_IMGBB_API_KEY?.trim());
}

/**
 * Uploads an image file and returns a permanent URL.
 *
 * @param file      the picked file (must be ≤ 5 MB for ImageBB)
 * @param name      used for the fallback avatar and the upload name
 * @param onFallback when ImageBB is not configured, called instead of throwing
 */
export async function uploadAvatar(
  file: File,
  name: string,
  onFallback?: () => string
): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY?.trim();
  if (!key) {
    return onFallback?.() ?? generateAvatar(name);
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB");
  }

  const body = new FormData();
  body.append("key", key);
  body.append("image", file);
  body.append("name", `lifelink-${name.replace(/\s+/g, "-").toLowerCase()}`);

  const response = await fetch(`${IMGBB_ENDPOINT}?key=${encodeURIComponent(key)}`, {
    method: "POST",
    body,
  });

  if (!response.ok) {
    throw new Error("Image upload failed – please try another photo");
  }

  const payload = (await response.json()) as {
    success?: boolean;
    data?: { url?: string; display_url?: string };
    error?: { message?: string };
  };

  const url = payload.data?.display_url ?? payload.data?.url;
  if (!payload.success || !url) {
    throw new Error(payload.error?.message ?? "Image upload failed");
  }
  return url;
}

export default uploadAvatar;
