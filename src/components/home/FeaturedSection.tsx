"use client";

import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import SectionHeading from "@/components/SectionHeading";

interface Feature {
  tag: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  image: string;
  alt: string;
}

const FEATURES: Feature[] = [
  {
    tag: "Step 01",
    title: "Register once, stay ready",
    body: "Create your donor profile with blood group, district and upazila. Your details stay private until you accept a request.",
    href: "/register",
    cta: "Join as a donor",
    image: "/images/feature-register.jpg",
    alt: "A nurse reviewing a donor registration on a tablet",
  },
  {
    tag: "Step 02",
    title: "Answer live blood requests",
    body: "Browse open donation requests filtered by blood group and location, then confirm the donation in a single click.",
    href: "/donation-requests",
    cta: "See open requests",
    image: "/images/feature-request.jpg",
    alt: "A doctor discussing a patient's blood test results",
  },
  {
    tag: "Step 03",
    title: "Fund the mission",
    body: "Every small contribution keeps donation camps, transport and screening kits running for the next family in need.",
    href: "/funding",
    cta: "Give a fund",
    image: "/images/feature-funding.jpg",
    alt: "A medical team collaborating in a hospital",
  },
];

/** Featured section – three equal cards sharing one heading style and grid. */
export default function FeaturedSection() {
  return (
    <section className="container-page py-16 md:py-24">
      <SectionHeading
        eyebrow="Featured"
        title="A shorter path between a donor and a hospital bed"
        description="LifeLink keeps the whole journey in one place – from the moment you sign up to the moment the blood reaches the patient."
      />

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, index) => (
          <article
            key={feature.title}
            data-aos="fade-up"
            data-aos-delay={index * 90}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-lift"
          >
            {/* uniform image box – same aspect ratio on every card */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-base-200">
              <Image
                src={feature.image}
                alt={feature.alt}
                fill
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 30vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span className="badge badge-primary absolute left-3 top-3 border-0 shadow-soft">
                {feature.tag}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
              <h3 className="text-lg font-bold leading-snug">{feature.title}</h3>
              <p className="flex-1 text-sm leading-relaxed text-base-content/65">
                {feature.body}
              </p>
              <Link
                href={feature.href}
                className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5"
              >
                {feature.cta} <FiArrowRight aria-hidden />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
