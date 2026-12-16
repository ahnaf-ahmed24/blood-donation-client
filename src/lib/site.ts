/** Public site configuration – every value comes from an environment variable. */

export const site = {
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? "LifeLink",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+880 1700-000000",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@lifelink.example",
  tagline: "Give blood, give life.",
  description:
    "LifeLink connects voluntary blood donors with people who need blood – fast, transparent and free.",
  address: "Zahir Raihan Rd, Dhaka 1215, Bangladesh",
} as const;

/** Placeholder social profiles – the X (Twitter) link uses the new X logo. */
export const socialLinks = {
  x: "https://x.com/",
  facebook: "https://facebook.com/",
  linkedin: "https://linkedin.com/",
  github: "https://github.com/ahnaf-ahmed24",
} as const;

export default site;
