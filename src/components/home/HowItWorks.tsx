"use client";

import Link from "next/link";
import { FiCheck, FiHeart, FiMapPin, FiUsers } from "react-icons/fi";
import SectionHeading from "@/components/SectionHeading";

const STEPS = [
  {
    icon: FiUsers,
    title: "Create your donor profile",
    body: "Sign up with your blood group, district and upazila. No email verification, no waiting – you are searchable in under a minute.",
  },
  {
    icon: FiMapPin,
    title: "Get matched nearby",
    body: "Open requests are matched to your blood group and location, so you only see calls you can actually answer.",
  },
  {
    icon: FiHeart,
    title: "Confirm the donation",
    body: "Accept a request, meet the recipient's hospital and mark the donation once it is completed.",
  },
];

const STATS = [
  { value: "2,400+", label: "Registered donors" },
  { value: "7,850+", label: "Lives impacted" },
  { value: "36", label: "Open requests" },
  { value: "24/7", label: "Response window" },
];

/** How it works + a compact stats strip. */
export default function HowItWorks() {
  return (
    <section className="bg-base-200/60">
      <div className="container-page py-16 md:py-24">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps between you and someone who needs blood"
          description="LifeLink strips out the phone trees and the group chats. Register once and respond to live requests from your dashboard."
        />

        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              data-aos="fade-up"
              data-aos-delay={index * 90}
              className="relative flex h-full flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-6 shadow-soft sm:p-7"
            >
              <span className="absolute right-5 top-4 text-5xl font-extrabold text-primary/10">
                0{index + 1}
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                <step.icon size={22} aria-hidden />
              </span>
              <h3 className="text-lg font-bold leading-snug">{step.title}</h3>
              <p className="text-sm leading-relaxed text-base-content/65">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        {/* stats strip */}
        <div
          data-aos="fade-up"
          className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-base-300 bg-base-300 lg:grid-cols-4"
        >
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1 bg-base-100 px-4 py-6 text-center"
            >
              <p className="text-2xl font-extrabold text-primary sm:text-3xl">
                {stat.value}
              </p>
              <p className="text-xs font-medium uppercase tracking-wider text-base-content/55 sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <Link href="/register" className="btn btn-primary px-7">
            <FiCheck aria-hidden /> Register as a donor
          </Link>
          <p className="text-xs text-base-content/55">
            Free forever · your contact details stay private until you accept a
            request.
          </p>
        </div>
      </div>
    </section>
  );
}
