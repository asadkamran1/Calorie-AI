import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PrivateAppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
