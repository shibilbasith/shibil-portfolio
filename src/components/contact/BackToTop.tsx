"use client";

import { ArrowUp } from "@phosphor-icons/react";
import { scrollToId } from "@/components/providers/SmoothScroll";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => scrollToId("top")}
      className="group inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-[14px] font-medium text-ink transition-colors hover:bg-ink hover:text-paper active:scale-[0.97]"
    >
      Back to top
      <ArrowUp size={15} weight="bold" className="transition-transform group-hover:-translate-y-0.5" />
    </button>
  );
}
