"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ChevronDown, History, LogOut, ScanLine, Settings2 } from "lucide-react";
import { Brand } from "@/components/brand";
import { signOutAction } from "@/lib/auth/actions";

const links = [
  { href: "/app", label: "Overview", icon: BarChart3, exact: true },
  { href: "/app/meals", label: "Meal history", icon: History, exact: false },
  { href: "/app/settings", label: "Settings", icon: Settings2, exact: false },
];

export function AppShell({ children, name, email, signedIn }: { children: React.ReactNode; name?: string; email?: string; signedIn: boolean }) {
  const pathname = usePathname();
  return <div className="min-h-screen bg-[#f7f8f5]">
    <header className="sticky top-0 z-30 border-b border-[#e6ebe6] bg-white/95 backdrop-blur">
      <div className="page-width flex h-[68px] items-center justify-between gap-2 sm:gap-4">
        <Brand href="/app" />
        <nav aria-label="Application" className="flex shrink-0 items-center gap-1">
          {links.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return <Link key={href} href={href} aria-label={label} aria-current={active ? "page" : undefined} className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-semibold no-underline transition-colors ${active ? "bg-[#eaf4ef] text-[#145a43]" : "text-[#64716a] hover:bg-[#f5f7f5] hover:text-[#17211d]"}`}><Icon size={16} /><span className="hidden sm:inline">{label}</span></Link>;
          })}
          <Link href="/app/scan" aria-label="Scan food" className="button-primary !min-h-10 !rounded-xl !px-3 !text-sm"><ScanLine size={16} /><span className="hidden sm:inline">Scan food</span></Link>
        </nav>
        {signedIn ? <details className="group relative shrink-0">
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-xl px-2 text-sm font-semibold hover:bg-[#f5f7f5] [&::-webkit-details-marker]:hidden">
            <span className="grid size-8 place-items-center rounded-full bg-[#eaf4ef] text-xs font-bold text-[#145a43]">{(name || email || "U").slice(0, 1).toUpperCase()}</span>
            <span className="hidden max-w-[130px] truncate md:inline">{name || email}</span><ChevronDown size={14} className="hidden text-[#78837d] md:block" />
          </summary>
          <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-52 rounded-xl border border-[#e3e9e4] bg-white p-2 shadow-xl">
            <p className="truncate px-3 py-2 text-xs text-[#78837d]">{email}</p>
            <form action={signOutAction}><button type="submit" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-[#47544c] hover:bg-[#f7f8f5]"><LogOut size={15} /> Sign out</button></form>
          </div>
        </details> : <Link href="/auth/sign-in" className="shrink-0 whitespace-nowrap text-xs font-bold text-[#145a43] no-underline sm:text-sm">Sign in</Link>}
      </div>
    </header>
    <main className="page-width py-8 pb-16 sm:py-10">{children}</main>
    <footer className="border-t border-[#e3e9e4] bg-white py-5"><div className="page-width flex flex-wrap items-center justify-between gap-3 text-xs text-[#78837d]"><span>Nutrition estimates are for general information, not medical advice.</span><div className="flex gap-4"><Link href="/privacy" className="no-underline hover:text-[#145a43]">Privacy</Link><Link href="/terms" className="no-underline hover:text-[#145a43]">Terms</Link></div></div></footer>
  </div>;
}
