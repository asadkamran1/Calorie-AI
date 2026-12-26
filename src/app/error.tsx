"use client";

import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="grid min-h-screen place-items-center bg-[#f7f8f5] px-5 py-12">
    <section className="panel w-full max-w-[480px] p-7 text-center sm:p-9">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#fff2f1] text-[#b42318]"><AlertCircle size={21} /></span>
      <h1 className="mt-5 text-2xl font-semibold tracking-[-.035em]">That didn&apos;t load as expected.</h1>
      <p className="mt-2 text-sm leading-6 text-[#64716a]">Your data hasn&apos;t been changed. Try again, or return to the home page.</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row"><button type="button" onClick={reset} className="button-primary"><RefreshCw size={16} /> Try again</button><Link href="/" className="button-secondary">Go home</Link></div>
    </section>
  </main>;
}
