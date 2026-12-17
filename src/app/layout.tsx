import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { site } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteName = site.name;
const siteUrl = site.url;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} – Blood Donation Application`,
    template: `%s | ${siteName}`,
  },
  description:
    "LifeLink connects voluntary blood donors with people who need blood. Register as a donor, respond to donation requests and help save a life today.",
  keywords: [
    "blood donation",
    "donate blood",
    "blood donor",
    "find donor",
    "blood bank",
    "LifeLink",
  ],
  openGraph: {
    title: `${siteName} – Blood Donation Application`,
    description:
      "Find blood donors near you, respond to donation requests and fund blood donation drives.",
    url: siteUrl,
    siteName,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} – Blood Donation Application`,
    description: "Find blood donors near you and respond to donation requests.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#dc2626",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="lifelink"
      className={`${jakarta.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the stored (or OS) theme while the HTML is still parsing,
            so a dark-mode visitor never sees a light first paint. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-base-100 text-base-content antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
