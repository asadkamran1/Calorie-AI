import Link from "next/link";

export default function NotFound() {
  return <main className="grid min-h-screen place-items-center bg-[#f7f8f5] px-5 py-12"><section className="panel w-full max-w-[440px] p-8 text-center"><p className="eyebrow">404</p><h1 className="mt-3 text-2xl font-semibold tracking-[-.035em]">We couldn&apos;t find that page.</h1><p className="mt-2 text-sm leading-6 text-[#64716a]">Try the home page or open your food journal.</p><div className="mt-6 flex justify-center gap-3"><Link href="/" className="button-secondary">Home</Link><Link href="/app" className="button-primary">Open app</Link></div></section></main>;
}
