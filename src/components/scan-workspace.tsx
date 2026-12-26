"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Camera, Check, ImagePlus, LoaderCircle, ShieldCheck, Sparkles, Upload, X } from "lucide-react";
import { FoodItemEditor } from "@/components/food-item-editor";
import { compressFoodImage } from "@/lib/image";
import type { AnalysisResult, FoodItem } from "@/lib/nutrition";

export function ScanWorkspace({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const uploadRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [compressedImage, setCompressedImage] = useState<{ mimeType: string; data: string } | null>(null);
  const [keepPhoto, setKeepPhoto] = useState(false);
  const [items, setItems] = useState<FoodItem[]>([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [title, setTitle] = useState("");
  const [mealType, setMealType] = useState<"breakfast" | "lunch" | "dinner" | "snack">("lunch");
  const [notes, setNotes] = useState("");
  const [eatenAt, setEatenAt] = useState(() => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function chooseFile(nextFile?: File) {
    setError("");
    setNotice("");
    setItems([]);
    setStatusMessage("");
    setCompressedImage(null);
    setKeepPhoto(false);
    setPreviewUrl(nextFile ? URL.createObjectURL(nextFile) : "");
    setFile(nextFile ?? null);
    if (nextFile) setTitle((previous) => previous || nextFile.name.replace(/\.[^.]+$/, "").slice(0, 120));
  }

  function onDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!busy) chooseFile(event.dataTransfer.files[0]);
  }

  async function analyze() {
    if (!file) { setError("Choose a food photo first."); return; }
    if (!signedIn) { router.push("/auth/sign-in"); return; }
    setBusy(true);
    setError("");
    setNotice("");
    setItems([]);
    try {
      const image = await compressFoodImage(file);
      setCompressedImage(image);
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: crypto.randomUUID(), image }),
      });
      const result = await response.json() as AnalysisResult & { error?: string };
      if (!response.ok) {
        if (response.status === 401) { router.push("/auth/sign-in"); return; }
        throw new Error(result.error || "This image could not be analyzed.");
      }
      setStatusMessage(result.message);
      if (result.status === "foods") {
        setItems(result.foods);
        if (!title) setTitle(result.foods.map((food) => food.name).slice(0, 2).join(" + "));
      } else {
        setNotice(result.status === "non_food" ? "This doesn’t look like a food photo. Try a clear photo of a meal, or add foods manually." : "There isn’t enough visible detail for a reliable estimate. Try another angle or add foods manually.");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "This image could not be analyzed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function saveMeal() {
    if (!signedIn) { router.push("/auth/sign-in"); return; }
    if (!title.trim() || !eatenAt || Number.isNaN(new Date(eatenAt).getTime())) { setError("Enter a meal name and a valid date and time."); return; }
    if (items.length === 0) { setError("Add at least one food item before saving."); return; }
    setBusy(true);
    setError("");
    let uploadedPath: string | null = null;
    let mealResponseReceived = false;
    try {
      if (keepPhoto && file) {
        const image = compressedImage ?? await compressFoodImage(file);
        const uploadResponse = await fetch("/api/meals/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(image),
        });
        const uploadResult = await uploadResponse.json() as { path?: string; error?: string };
        if (!uploadResponse.ok || !uploadResult.path) throw new Error(uploadResult.error || "The private meal photo could not be saved.");
        uploadedPath = uploadResult.path;
      }
      const response = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), meal_type: mealType, eaten_at: new Date(eatenAt).toISOString(), notes, items, image_path: uploadedPath }),
      });
      mealResponseReceived = true;
      const result = await response.json() as { id?: string; error?: string };
      if (!response.ok) throw new Error(result.error || "This meal could not be saved.");
      setNotice("Meal saved to your journal.");
      setItems([]);
      setFile(null);
      setCompressedImage(null);
      setKeepPhoto(false);
      setStatusMessage("");
      setTitle("");
      setNotes("");
      router.refresh();
    } catch (caught) {
      let cleanupWarning = "";
      if (uploadedPath && mealResponseReceived) {
        try {
          const cleanup = await fetch("/api/meals/image", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: uploadedPath }) });
          if (!cleanup.ok) cleanupWarning = " A private photo may remain in your account storage; it stays private and will be removed with your account.";
        } catch {
          cleanupWarning = " A private photo may remain in your account storage; it stays private and will be removed with your account.";
        }
      }
      setError((caught instanceof Error ? caught.message : "This meal could not be saved.") + cleanupWarning);
    } finally {
      setBusy(false);
    }
  }

  return <div className="mx-auto max-w-[880px]">
    <Link href="/app" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#64716a] no-underline hover:text-[#145a43]"><ArrowLeft size={16} /> Back to overview</Link>
    <div className="mb-7"><p className="eyebrow">Food scanner</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">What&apos;s on your plate?</h1><p className="mt-3 max-w-[650px] leading-7 text-[#64716a]">Add a photo for an AI-assisted estimate, or enter your meal by hand. Review and adjust everything before saving.</p></div>
    <section className="panel p-4 sm:p-6">
      <div className="flex items-start gap-3 rounded-xl bg-[#f2f7f3] p-3.5 text-sm leading-6 text-[#47544c]"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#145a43]" /><p>For an analysis, your image is sent to Google Gemini through our server. It isn&apos;t stored with your account unless you explicitly choose to keep it. Nutrition values are estimates, not medical advice.</p></div>
      {previewUrl ? <div className="relative mt-5 overflow-hidden rounded-2xl border border-[#e3e9e4] bg-[#f7f8f5]">
        {/* The URL is created locally from the selected file and is never persisted. */}
        <div role="img" aria-label="Preview of the selected meal" className="h-[280px] bg-contain bg-center bg-no-repeat sm:h-[390px]" style={{ backgroundImage: `url("${previewUrl}")` }} />
        <button type="button" onClick={() => chooseFile(undefined)} aria-label="Remove selected image" className="absolute right-3 top-3 grid size-10 place-items-center rounded-xl bg-white text-[#47544c] shadow"><X size={18} /></button>
        <div className="flex flex-wrap gap-2 border-t border-[#e3e9e4] bg-white p-3"><button type="button" disabled={busy} onClick={() => uploadRef.current?.click()} className="button-secondary !min-h-10 !px-3 !text-sm"><ImagePlus size={16} /> Replace</button><button type="button" disabled={busy} onClick={() => cameraRef.current?.click()} className="button-secondary !min-h-10 !px-3 !text-sm"><Camera size={16} /> Take photo</button></div>
      </div> : <div onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop} className={`mt-5 grid min-h-[245px] place-items-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${dragging ? "border-[#2d8061] bg-[#f1f8f3]" : "border-[#dce5de] bg-[#fbfcfa]"}`}>
        <div><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#eaf4ef] text-[#145a43]"><Upload size={20} /></span><p className="mt-4 font-bold">Drop a photo of your food here</p><p className="mt-1 text-sm text-[#78837d]">JPEG, PNG, or WebP · up to 20 MB before compression</p><div className="mt-4 flex flex-wrap justify-center gap-2"><button type="button" disabled={busy} onClick={() => uploadRef.current?.click()} className="button-secondary !min-h-10 !px-3 !text-sm"><ImagePlus size={16} /> Choose image</button><button type="button" disabled={busy} onClick={() => cameraRef.current?.click()} className="button-secondary !min-h-10 !px-3 !text-sm"><Camera size={16} /> Use camera</button></div></div>
      </div>}
      <input ref={uploadRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-hidden="true" tabIndex={-1} disabled={busy} onChange={(event) => { chooseFile(event.target.files?.[0]); event.target.value = ""; }} />
      <input ref={cameraRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" aria-hidden="true" tabIndex={-1} disabled={busy} onChange={(event) => { chooseFile(event.target.files?.[0]); event.target.value = ""; }} />
      {file && <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center"><button type="button" onClick={analyze} disabled={busy || !signedIn} className="button-primary"><span>{busy ? <LoaderCircle size={17} className="animate-spin" /> : <Sparkles size={17} />}</span>{busy ? "Analyzing…" : "Analyze with AI"}</button>{!signedIn && <p className="text-sm text-[#64716a]">Sign in to run a private analysis. <Link href="/auth/sign-in" className="font-bold text-[#145a43]">Sign in</Link></p>}</div>}
      {busy && <div role="status" className="mt-4 flex items-center gap-3 rounded-xl bg-[#f2f7f3] p-4 text-sm text-[#47544c]"><LoaderCircle size={18} className="animate-spin text-[#145a43]" />Looking at visible foods and estimating portions. This may take a few seconds.</div>}
    </section>

    {statusMessage && <div className="mt-5 rounded-xl border border-[#d6e8dc] bg-[#f2f8f3] p-4"><div className="flex items-center gap-2 font-semibold text-[#145a43]"><Check size={17} /> Analysis ready</div><p className="mt-1 text-sm leading-6 text-[#526158]">{statusMessage}</p></div>}
    {notice && <div role="status" className="mt-5 rounded-xl border border-[#e3e9e4] bg-white p-4 text-sm leading-6 text-[#526158]">{notice}</div>}
    {error && <div role="alert" className="mt-5 rounded-xl border border-[#f1d8d5] bg-[#fff4f2] p-4 text-sm leading-6 text-[#9b2c23]">{error}</div>}

    <section className="panel mt-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">Meal details</h2><p className="mt-1 text-sm text-[#78837d]">Review detected foods or add your own.</p></div>{items.length > 0 && <span className="rounded-full bg-[#eaf4ef] px-3 py-1 text-xs font-bold text-[#145a43]">{items.length} {items.length === 1 ? "item" : "items"}</span>}</div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Meal name<input className="field !min-h-11 text-sm font-normal" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="e.g. Lunch bowl" required /></label>
        <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Meal type<select className="field !min-h-11 text-sm font-normal" value={mealType} onChange={(event) => setMealType(event.target.value as typeof mealType)}><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option></select></label>
        <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Date and time<input className="field !min-h-11 text-sm font-normal" type="datetime-local" value={eatenAt} onChange={(event) => setEatenAt(event.target.value)} required /></label>
        <label className="grid gap-1.5 text-xs font-semibold text-[#56625b]">Notes (optional)<input className="field !min-h-11 text-sm font-normal" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} placeholder="Anything you’d like to remember" /></label>
      </div>
      <div className="mt-5"><FoodItemEditor items={items} onChange={setItems} /></div>
      {file && <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[#e3e9e4] bg-[#fbfcfa] p-3 text-sm"><input type="checkbox" checked={keepPhoto} onChange={(event) => setKeepPhoto(event.target.checked)} className="mt-1 accent-[#145a43]" /><span><span className="font-semibold">Keep this photo in my private meal history</span><span className="mt-1 block text-xs leading-5 text-[#78837d]">Off by default. If selected, the image is saved in private Supabase Storage and shown with a short-lived signed link.</span></span></label>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0ed] pt-5"><p className="max-w-[530px] text-xs leading-5 text-[#78837d]">All nutrient values are estimates. Check portions and values before adding them to your journal.</p><button type="button" onClick={saveMeal} disabled={busy || !signedIn || items.length === 0} className="button-primary"><Check size={17} />Save meal</button></div>
      {!signedIn && <p className="mt-3 text-right text-xs text-[#64716a]"><Link href="/auth/sign-in" className="font-bold text-[#145a43]">Sign in</Link> to save this meal to your journal.</p>}
    </section>
  </div>;
}
