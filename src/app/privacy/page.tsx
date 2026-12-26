import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return <main className="min-h-screen bg-white"><header className="page-width flex h-20 items-center justify-between"><Brand /><Link href="/" className="text-sm font-semibold text-[#145a43]">Back home</Link></header><article className="page-width max-w-[760px] py-10 pb-20"><p className="eyebrow">Privacy</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.04em]">Your meals are personal.</h1><p className="mt-4 text-sm text-[#64716a]">Last updated: December 2026</p><div className="mt-9 space-y-7 text-[15px] leading-7 text-[#47544c]">
    <section><h2 className="text-lg font-bold text-[#17211d]">What we collect</h2><p>When you create an account, we process your email address and optional profile information. If you save meals, we store the meal details, food items, nutrition estimates, goals, and preferences you enter or choose to save.</p></section>
    <section><h2 className="text-lg font-bold text-[#17211d]">Food photos and AI processing</h2><p>When you request an analysis, the selected image is transmitted to Google Gemini through our server to identify visible foods and estimate nutrition. The image is not saved to your Calorie AI account by default. If you explicitly choose to keep a photo with a saved meal, it is stored in private Supabase Storage and accessed through a short-lived signed link. Google may process analysis images according to its own terms and privacy disclosures. Do not upload images containing sensitive personal information.</p></section>
    <section><h2 className="text-lg font-bold text-[#17211d]">How your data is protected</h2><p>Account data is associated with your authenticated account and protected by database access policies. We use service providers to host and operate the service. No online service can promise absolute security, so use a unique password and keep your sign-in links private.</p></section>
    <section><h2 className="text-lg font-bold text-[#17211d]">Your choices</h2><p>You can export or delete your saved data from Settings. Deleting your account removes your Calorie AI account data. Some limited operational records may be retained where required for security, legal compliance, or abuse prevention.</p></section>
    <section><h2 className="text-lg font-bold text-[#17211d]">Nutrition information</h2><p>AI-generated nutrition values are estimates for general informational use only. They are not medical advice and should not be used to diagnose, treat, or manage a health condition.</p></section>
    <p>Configure a support contact and jurisdiction-specific legal review before public launch.</p>
  </div></article></main>;
}
