import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://shah-foladi-website.vercel.app";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#cb9274" },
    { media: "(prefers-color-scheme: dark)", color: "#cb9274" },
  ],
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Shah Foladi Travel | Explore Afghanistan",
    template: "%s | Shah Foladi Travel",
  },
  description:
    "Shah Foladi Travel is a local Afghanistan tour company offering curated packages, destinations, and booking support across the country.",
  applicationName: "Shah Foladi Travel",
  authors: [{ name: "Shah Foladi Travel" }],
  creator: "Shah Foladi Travel",
  publisher: "Shah Foladi Travel",
  keywords: [
    "Afghanistan tours",
    "Shah Foladi",
    "Afghanistan travel agency",
    "Bamyan tour",
    "Wakhan tour",
    "Kabul travel",
    "Explore Afghanistan",
  ],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
  },
  appleWebApp: {
    capable: true,
    title: "Shah Foladi",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Shah Foladi Travel",
    title: "Shah Foladi Travel | Explore Afghanistan",
    description:
      "Local Afghanistan tours with curated packages, destinations, and trusted on-ground support.",
    images: [
      {
        url: "/brand/logo-transparent.png",
        width: 1024,
        height: 1024,
        alt: "Shah Foladi Travel logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shah Foladi Travel | Explore Afghanistan",
    description:
      "Local Afghanistan tours with curated packages, destinations, and trusted on-ground support.",
    images: ["/brand/logo-transparent.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: siteUrl,
    languages: {
      en: `${siteUrl}/en`,
      fa: `${siteUrl}/dari`,
      ps: `${siteUrl}/ps`,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Shah Foladi" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className={`${geistSans.variable} min-h-screen bg-background text-foreground antialiased`}>
        {children}
      </body>
    </html>
  );
}
