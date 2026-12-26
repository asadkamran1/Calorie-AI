import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/brand";

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <main className="min-h-screen bg-white">
    <header className="page-width flex h-[76px] items-center justify-between"><Brand /><Link href="/app" className="inline-flex items-center gap-2 text-sm font-semibold text-[#64716a] no-underline"><ArrowLeft size={16} /> Explore first</Link></header>
    <div className="grid min-h-[calc(100vh-76px)] lg:grid-cols-2">
      <section className="flex items-center justify-center px-5 py-12 sm:px-10"><div className="w-full max-w-[430px]">{children}</div></section>
      <aside className="hidden items-center justify-center bg-[#f2f6f1] p-12 lg:flex"><div className="max-w-[390px]"><div className="mb-6 grid size-14 place-items-center rounded-2xl bg-white text-[#145a43] shadow-sm"><span className="text-xl">✳</span></div><p className="text-3xl font-semibold leading-tight tracking-[-.045em]">Make room for curiosity, not food rules.</p><p className="mt-4 leading-7 text-[#64716a]">Your food journal can help you notice patterns. You choose your goals, review every estimate, and stay in control of your data.</p></div></aside>
    </div>
  </main>;
}
