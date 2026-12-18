"use client";

import { type ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import "aos/dist/aos.css";
import { AuthProvider } from "@/context/AuthContext";

/**
 * Client-side shell: authentication context and toast notifications.
 *
 * The AOS scroll-reveal layer is intentionally *not* initialised here — see
 * `AosInit`, which mounts at the end of each page that uses `data-aos`.
 */
export default function Providers({ children }: { children: ReactNode }) {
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
