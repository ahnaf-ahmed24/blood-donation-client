import { cacheLife } from "next/cache";
import Link from "next/link";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import {
  FaFacebookF,
  FaGithub,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import Logo from "@/components/Logo";
import { site, socialLinks } from "@/lib/site";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search", label: "Search Donors" },
  { href: "/funding", label: "Funding" },
];

const involvedLinks = [
  { href: "/register", label: "Become a donor" },
  { href: "/dashboard/create-donation-request", label: "Request blood" },
  { href: "/funding", label: "Give a fund" },
  { href: "/dashboard", label: "Dashboard" },
];

const socials = [
  { href: socialLinks.x, label: "X (Twitter)", Icon: FaXTwitter },
  { href: socialLinks.facebook, label: "Facebook", Icon: FaFacebookF },
  { href: socialLinks.linkedin, label: "LinkedIn", Icon: FaLinkedinIn },
  { href: socialLinks.github, label: "GitHub", Icon: FaGithub },
];

export default function Footer() {
  return (
    <footer className="border-t border-base-300 bg-base-200/70">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        {/* brand */}
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-base-content/65">
            {site.description}
          </p>
          <div className="flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="grid h-9 w-9 place-items-center rounded-lg border border-base-300 bg-base-100 text-base-content/70 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary"
              >
                <Icon aria-hidden />
              </a>
            ))}
          </div>
        </div>

        {/* quick links */}
        <nav aria-label="Footer quick links">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-base-content">Quick links</h3>
          <ul className="mt-3 space-y-2.5 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-base-content/65 transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* get involved */}
        <nav aria-label="Get involved">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-base-content">Get involved</h3>
          <ul className="mt-3 space-y-2.5 text-sm">
            {involvedLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-base-content/65 transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* contact */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-base-content">Contact</h3>
          <ul className="mt-3 space-y-3 text-sm text-base-content/65">
            <li className="flex items-start gap-2.5">
              <FiPhone className="mt-0.5 shrink-0 text-primary" aria-hidden />
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-primary">
                {site.phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <FiMail className="mt-0.5 shrink-0 text-primary" aria-hidden />
              <a href={`mailto:${site.email}`} className="break-all hover:text-primary">
                {site.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <FiMapPin className="mt-0.5 shrink-0 text-primary" aria-hidden />
              <span>{site.address}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-base-300">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-base-content/55 sm:flex-row">
          <p>
            © <CopyrightYear />{" "}
            {site.name} – Blood Donation Application. All rights reserved.
          </p>
          <p>
            Built to connect donors with the people who need them most.{" "}
            <span className="text-primary">Give blood, give life.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Copyright year. Cache Components forbids reading `new Date()` while the
 * static shell is prerendered, so the read lives in a cached scope instead:
 * the page stays fully static and the value is refreshed at most once a day.
 */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
