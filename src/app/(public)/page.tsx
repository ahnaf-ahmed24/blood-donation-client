import type { Metadata } from "next";
import Banner from "@/components/home/Banner";
import FeaturedSection from "@/components/home/FeaturedSection";
import HowItWorks from "@/components/home/HowItWorks";
import ContactSection from "@/components/home/ContactSection";
import AosInit from "@/components/AosInit";

export const metadata: Metadata = {
  title: "LifeLink – Blood Donation Application",
  description:
    "LifeLink connects voluntary blood donors with people who need blood. Register as a donor, respond to donation requests and help save a life today.",
};

/**
 * Home page – navbar / banner / featured / how-it-works / contact / footer
 * exactly as required by the brief.
 */
export default function HomePage() {
  return (
    <>
      <Banner />
      <FeaturedSection />
      <HowItWorks />
      <ContactSection />
      {/* Must stay last: AOS only touches the elements above once they are hydrated. */}
      <AosInit />
    </>
  );
}
