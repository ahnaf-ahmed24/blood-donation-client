"use client";

import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiSearch, FiShield, FiZap } from "react-icons/fi";

const donorAvatars = ["RA", "FA", "KH", "NJ"];

export default function Banner() {
  return (
    <section className="relative overflow-hidden bg-base-100">
      {/* soft decorative blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-24 h-80 w-80 rounded-full bg-secondary/10 blur-3xl"
      />

      <div className="container-page relative grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        {/* copy */}
        <div className="flex flex-col items-start gap-6" data-aos="fade-right">
          <span className="badge badge-primary badge-outline gap-2 px-4 py-3 text-sm font-semibold">
            <FiZap aria-hidden /> Trusted donor network · Bangladesh
          </span>

          <h1 className="text-balance text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            One donation can be
            <span className="text-primary"> someone&rsquo;s second chance</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-base-content/70">
            LifeLink brings voluntary donors and people in need onto one platform.
            Register once, respond to nearby blood requests in seconds, and help a
            family breathe easier today.
          </p>

          {/* primary action pair – reused everywhere on the site */}
          <div className="flex flex-wrap gap-3">
            <Link href="/register" className="btn btn-primary px-7">
              Join as a donor <FiArrowRight aria-hidden />
            </Link>
            <Link href="/search" className="btn btn-outline btn-primary px-7">
              <FiSearch aria-hidden /> Search Donors
            </Link>
          </div>

          {/* trust row */}
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <div className="flex -space-x-3">
              {donorAvatars.map((initials) => (
                <span
                  key={initials}
                  className="grid h-10 w-10 place-items-center rounded-full border-2 border-base-100 bg-primary/90 text-xs font-bold text-primary-content"
                >
                  {initials}
                </span>
              ))}
              <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-base-100 bg-neutral text-xs font-bold text-neutral-content">
                +2k
              </span>
            </div>
            <p className="text-sm text-base-content/65">
              <strong className="text-base-content">2,400+</strong> donors ready to
              help · avg. response under 30 min
            </p>
          </div>

          <p className="flex items-center gap-2 text-xs text-base-content/55">
            <FiShield aria-hidden className="text-success" />
            Your contact details are only shared after you accept a request.
          </p>
        </div>

        {/* visual */}
        <div className="relative" data-aos="fade-left">
          <div className="relative mx-auto aspect-[3/2] w-full max-w-xl overflow-hidden rounded-[1.75rem] border border-base-300 bg-base-200 shadow-lift">
            <Image
              src="/images/hero-healthcare.jpg"
              alt="A team of doctors and nurses at a LifeLink partner hospital"
              fill
              priority
              sizes="(max-width: 1024px) 92vw, 44rem"
              className="object-cover"
            />
          </div>

          {/* floating stat cards */}
          <div className="absolute -bottom-5 left-2 rounded-2xl border border-base-300 bg-base-100 px-4 py-3 shadow-lift sm:left-6">
            <p className="text-xs uppercase tracking-wider text-base-content/50">
              Lives impacted
            </p>
            <p className="text-xl font-extrabold text-primary">7,850+</p>
          </div>

          <div className="absolute -right-1 top-6 rounded-2xl border border-base-300 bg-base-100 px-4 py-3 shadow-lift sm:-right-4">
            <p className="text-xs uppercase tracking-wider text-base-content/50">
              Open requests
            </p>
            <p className="text-xl font-extrabold text-secondary">36</p>
          </div>
        </div>
      </div>
    </section>
  );
}
