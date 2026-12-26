import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return <main className="min-h-screen bg-white"><header className="page-width flex h-20 items-center justify-between"><Brand /><Link href="/" className="text-sm font-semibold text-[#145a43]">Back home</Link></header><article className="page-width max-w-[760px] py-10 pb-20"><p className="eyebrow">Terms</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.04em]">A clear, respectful starting point.</h1><p className="mt-4 text-sm text-[#64716a]">Last updated: December 2026</p><div className="mt-9 space-y-7 text-[15px] leading-7 text-[#47544c]">
    <section><h2 className="text-lg font-bold text-[#17211d]">Informational use</h2><p>Calorie AI offers food logging and AI-assisted estimates for general informational purposes. Nutrition values may be incomplete or inaccurate. They are not a substitute for professional medical or dietary advice.</p></section>
    <section><h2 className="text-lg font-bold text-[#17211d]">Your account</h2><p>Keep your account credentials secure and provide accurate information. You are responsible for activity performed through your account. You may stop using the service and request account deletion through Settings.</p></section>
    <section><h2 className="text-lg font-bold text-[#17211d]">Acceptable use</h2><p>Do not misuse the service, attempt to access another person’s data, interfere with service operation, or upload content you do not have permission to share.</p></section>
    <section><h2 className="text-lg font-bold text-[#17211d]">Service availability</h2><p>The service and AI estimates are provided as available. External providers, configuration, or network issues may make some features temporarily unavailable.</p></section>
    <p>These starter terms require review by qualified counsel and localization before production use.</p>
  </div></article></main>;
}
