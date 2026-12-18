"use client";

import { useEffect } from "react";
import AOS from "aos";

/**
 * Scroll-reveal bootstrap (AOS).
 *
 * Rendered as the **last child of every page that uses `data-aos`** rather
 * than from the root provider. AOS mutates those elements after init (adds
 * `aos-init` / `aos-animate`), and booting it from the root lets it touch
 * markup that React has not finished hydrating yet — which shows up as a
 * hydration className mismatch in the console. Mounted here, its effect runs
 * inside the same boundary as the animated content, strictly after hydration.
 */
export default function AosInit() {
  useEffect(() => {
    // AOS strips every `data-aos` attribute from the DOM when it is disabled,
    // which leaves React hydrating elements whose attributes a third party
    // already removed. Reduced-motion visitors therefore get instant
    // transitions instead of a disabled library, so the attributes stay ours.
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    AOS.init({
      duration: reducedMotion ? 0 : 650,
      easing: "ease-out-cubic",
      once: true,
      offset: 80,
    });
  }, []);

  return null;
}
