import Link from "next/link";
import { Leaf } from "lucide-react";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} aria-label="Calorie AI home" className="inline-flex shrink-0 items-center gap-2 font-bold tracking-tight text-[#17211d] no-underline">
      <span className="grid size-9 place-items-center rounded-xl bg-[#eaf4ef] text-[#145a43]"><Leaf size={19} strokeWidth={2.2} /></span>
      <span className="text-[17px]">calorie<span className="text-[#2d8061]">ai</span></span>
    </Link>
  );
}
