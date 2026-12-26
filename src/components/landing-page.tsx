"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Check, ChevronDown, CircleHelp, Leaf, Menu, ScanLine, ShieldCheck, Sparkles, Utensils, X } from "lucide-react";
import { useState } from "react";
import { Brand } from "@/components/brand";

const features = [
  { icon: ScanLine, title: "See the full plate", text: "Get separate estimates for the foods we can identify, not just one vague number." },
  { icon: ShieldCheck, title: "Your meals stay yours", text: "Private by design. Your saved journal belongs to your account, protected by row-level security." },
  { icon: Leaf, title: "Progress without pressure", text: "Follow calories and macros against goals you choose. Every number is clearly an estimate." },
];

const faqs = [
  ["How accurate are the nutrition estimates?", "They are estimates based on a photo, not a lab measurement. Portion size, recipes, and preparation methods can change nutrition significantly. Review and edit every result before saving."],
  ["What happens to my food photos?", "Photos are sent to Google Gemini to perform an analysis when you choose to scan. Calorie AI does not save scan images by default. See the privacy policy for details about provider processing."],
  ["Do I need an account to try the app?", "You can explore the app interface without signing in. An account is required for live AI analysis and to save meals to your personal journal."],
];

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[500px]">
      <div className="absolute -left-7 top-14 size-28 rounded-full bg-[#e4efe8] blur-2xl" aria-hidden="true" />
      <div className="panel soft-shadow relative overflow-hidden p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-[#edf0ed] pb-4">
          <div className="flex items-center gap-2 text-sm font-bold"><span className="grid size-8 place-items-center rounded-lg bg-[#eaf4ef] text-[#145a43]"><ScanLine size={17} /></span> Meal scan</div>
          <span className="rounded-full bg-[#eaf4ef] px-3 py-1 text-[11px] font-semibold text-[#145a43]">Example estimate</span>
        </div>
        <div className="my-4 flex h-[195px] items-center justify-center overflow-hidden rounded-2xl bg-[#e9eee8] sm:h-[225px]">
          <div className="relative grid size-[170px] place-items-center rounded-full border-[11px] border-white bg-[#dbe9de] shadow-[0_8px_24px_rgba(25,65,41,.12)] sm:size-[190px]">
            <div className="absolute left-[27px] top-[35px] size-[65px] rounded-full bg-[#e9a657] shadow-inner" />
            <div className="absolute right-[27px] top-[30px] h-[73px] w-[53px] rotate-[16deg] rounded-[50%] bg-[#5e9661]" />
            <div className="absolute bottom-[29px] left-[39px] h-[45px] w-[88px] rotate-[-12deg] rounded-[50%] bg-[#f0d48d]" />
            <div className="absolute bottom-[42px] right-[31px] size-[29px] rounded-full bg-[#d87655]" />
            <span className="absolute bottom-1 right-0 grid size-8 place-items-center rounded-full border-2 border-white bg-[#145a43] text-white"><Check size={16} /></span>
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="mb-1 text-xs text-[#64716a]">Identified meal</p><p className="text-lg font-bold">Colorful grain bowl</p></div>
          <div className="text-right"><p className="text-2xl font-bold tabular-nums">~520 <span className="text-sm font-medium text-[#64716a]">kcal</span></p><p className="text-[11px] text-[#64716a]">estimated range 440–610</p></div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#edf0ed] pt-4 text-center">
          {[["Protein", "24g"], ["Carbs", "68g"], ["Fat", "16g"]].map(([label, amount]) => <div key={label} className="rounded-xl bg-[#f7f8f5] py-2.5"><p className="text-sm font-bold">{amount}</p><p className="mt-0.5 text-[11px] text-[#64716a]">{label}</p></div>)}
        </div>
        <p className="mt-3 text-center text-[10px] leading-relaxed text-[#78837d]">Illustrative example only. Actual analysis may vary; review values before saving.</p>
      </div>
      <div className="absolute -right-4 -top-4 hidden items-center gap-2 rounded-xl border border-[#e3e9e4] bg-white px-3 py-2 text-xs font-semibold shadow-lg sm:flex"><Sparkles size={14} className="text-[#2d8061]" /> Thoughtful food insights</div>
    </div>
  );
}

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <main>
      <header className="sticky top-0 z-30 border-b border-[#edf0ed] bg-[#f7f8f5]/95 backdrop-blur">
        <div className="page-width flex h-[72px] items-center justify-between">
          <Brand />
          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            <a className="text-sm font-medium text-[#56625b] hover:text-[#145a43]" href="#how-it-works">How it works</a>
            <a className="text-sm font-medium text-[#56625b] hover:text-[#145a43]" href="#features">Features</a>
            <a className="text-sm font-medium text-[#56625b] hover:text-[#145a43]" href="#faq">FAQ</a>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <Link href="/auth/sign-in" className="px-3 py-2 text-sm font-semibold text-[#17211d] no-underline">Sign in</Link>
            <Link href="/app" className="button-primary !min-h-10 !px-4 !text-sm">Get started <ArrowRight size={16} /></Link>
          </div>
          <button type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="grid size-10 place-items-center rounded-xl border border-[#e3e9e4] bg-white md:hidden">{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
        {menuOpen && <nav aria-label="Mobile navigation" className="page-width grid gap-1 border-t border-[#edf0ed] py-3 md:hidden">
          {[["How it works", "#how-it-works"], ["Features", "#features"], ["FAQ", "#faq"]].map(([text, href]) => <a key={text} href={href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 text-sm font-semibold text-[#344139]">{text}</a>)}
          <Link href="/app" className="button-primary mt-2">Explore Calorie AI <ArrowRight size={16} /></Link>
        </nav>}
      </header>

      <section className="page-width grid min-h-[650px] items-center gap-12 py-16 md:grid-cols-[1.05fr_.95fr] md:py-24">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}>
          <p className="eyebrow mb-5 inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#2d8061]" /> A more thoughtful food journal</p>
          <h1 className="max-w-[620px] text-[clamp(2.8rem,6.2vw,5.2rem)] font-semibold leading-[1.02] tracking-[-.065em]">Know What&apos;s on <span className="text-[#2d8061]">Your Plate.</span></h1>
          <p className="mt-6 max-w-[490px] text-base leading-7 text-[#64716a] sm:text-lg sm:leading-8">A quick photo can help you understand your meal. Get thoughtful nutrition estimates, make them your own, and build a food journal that fits your life.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/app" className="button-primary">Get started <ArrowRight size={17} /></Link>
            <a href="#how-it-works" className="button-secondary">See how it works <ArrowDown size={16} /></a>
          </div>
          <p className="mt-5 flex items-center gap-2 text-xs text-[#64716a]"><ShieldCheck size={15} className="text-[#2d8061]" /> Your estimates are yours to review. Always an estimate, never a diagnosis.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55, delay: .08 }}><ProductPreview /></motion.div>
      </section>

      <section id="how-it-works" className="border-y border-[#eaf0eb] bg-white py-20">
        <div className="page-width">
          <div className="mx-auto max-w-[620px] text-center"><p className="eyebrow">Simple by design</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">A little more clarity, in three steps.</h2><p className="mt-4 leading-7 text-[#64716a]">Make logging feel less like work and more like learning what works for you.</p></div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              [ScanLine, "01", "Take a photo", "Upload a meal photo or use your device camera. You stay in control of what you share."],
              [Sparkles, "02", "Review the estimate", "AI suggests foods, portions, and nutrients. Correct anything that doesn’t look right."],
              [Utensils, "03", "Keep what matters", "Save your meal to your private journal and see your own trends over time."],
            ].map(([Icon, number, title, text]) => {
              const StepIcon = Icon as typeof ScanLine;
              return <article key={String(number)} className="rounded-2xl border border-[#e8ede8] bg-[#fbfcfa] p-6"><div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-xl bg-[#eaf4ef] text-[#145a43]"><StepIcon size={20} /></span><span className="text-xs font-bold tracking-widest text-[#96a39a]">{String(number)}</span></div><h3 className="mt-6 text-lg font-bold">{String(title)}</h3><p className="mt-2 text-sm leading-6 text-[#64716a]">{String(text)}</p></article>;
            })}
          </div>
        </div>
      </section>

      <section id="features" className="page-width py-20 sm:py-24">
        <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:items-start">
          <div className="md:sticky md:top-28"><p className="eyebrow">Made for real life</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Helpful insight.<br />No food rules.</h2><p className="mt-4 max-w-md leading-7 text-[#64716a]">Calorie AI is here to make the details easier to see—not to tell you what you should eat.</p><Link href="/app" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#145a43] no-underline">Explore the app <ArrowRight size={16} /></Link></div>
          <div className="grid gap-4">{features.map(({ icon: Icon, title, text }) => <article key={title} className="panel flex gap-4 p-5 sm:p-6"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#eaf4ef] text-[#145a43]"><Icon size={20} /></span><div><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#64716a]">{text}</p></div></article>)}</div>
        </div>
      </section>

      <section id="faq" className="border-y border-[#eaf0eb] bg-white py-20">
        <div className="page-width max-w-[800px]">
          <div className="text-center"><p className="eyebrow inline-flex items-center gap-2"><CircleHelp size={14} /> Common questions</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em]">A few things to know.</h2></div>
          <div className="mt-9 divide-y divide-[#e8ede8]">{faqs.map(([question, answer]) => <details key={question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">{question}<ChevronDown size={17} className="shrink-0 text-[#64716a] transition-transform group-open:rotate-180" /></summary><p className="max-w-[680px] pt-3 text-sm leading-6 text-[#64716a]">{answer}</p></details>)}</div>
        </div>
      </section>

      <section className="page-width py-16 sm:py-20"><div className="flex flex-col items-start justify-between gap-6 rounded-[24px] bg-[#145a43] p-7 text-white sm:flex-row sm:items-center sm:p-10"><div><p className="text-sm font-semibold text-[#c5e1d1]">Start where you are</p><h2 className="mt-2 text-2xl font-semibold tracking-[-.03em] sm:text-3xl">A more mindful meal starts here.</h2></div><Link href="/app" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 font-bold text-[#145a43] no-underline hover:bg-[#eff7f1]">Open the app <ArrowRight size={17} /></Link></div></section>

      <footer className="border-t border-[#e3e9e4] bg-white py-8">
        <div className="page-width flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><Brand /><p className="text-xs text-[#78837d]">Nutrition estimates are informational and not medical advice.</p><div className="flex gap-5 text-xs font-semibold text-[#64716a]"><Link href="/privacy" className="no-underline hover:text-[#145a43]">Privacy</Link><Link href="/terms" className="no-underline hover:text-[#145a43]">Terms</Link></div></div>
      </footer>
    </main>
  );
}
