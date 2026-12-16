"use client";

import { useEffect, type ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import AOS from "aos";
import "aos/dist/aos.css";
import { AuthProvider } from "@/context/AuthContext";

/**
 * Client-side shell: authentication context, toast notifications and the
 * scroll-reveal animation layer (AOS) used across the marketing pages.
 */
export default function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    AOS.init({
      duration: 650,
      easing: "ease-out-cubic",
      once: true,
      offset: 80,
      disable: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }, []);

  return (
    <AuthProvider>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: {
            fontFamily: "var(--font-body)",
            borderRadius: "0.75rem",
            fontSize: "0.9rem",
          },
          success: { iconTheme: { primary: "#16a34a", secondary: "#fff" } },
          error: { iconTheme: { primary: "#dc2626", secondary: "#fff" } },
        }}
      />
    </AuthProvider>
  );
}
