import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Calorie AI — Know What's on Your Plate", template: "%s | Calorie AI" },
  description: "A thoughtful food journal with AI-assisted nutrition estimates. Understand your meals, build habits, and keep your data yours.",
  openGraph: {
    title: "Calorie AI — Know What's on Your Plate",
    description: "Understand your meals with a private, AI-assisted food journal.",
    type: "website",
    siteName: "Calorie AI",
  },
};

export const viewport: Viewport = {
  themeColor: "#f7f8f5",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
