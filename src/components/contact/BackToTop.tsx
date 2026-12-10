"use client";

import { ArrowUp } from "@phosphor-icons/react";
import { scrollToId } from "@/components/providers/SmoothScroll";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function BackToTop() {
  return (
    <MagneticButton
      onClick={() => scrollToId("top")}
      className="h-10 shrink-0 items-center whitespace-nowrap rounded-full border border-line-strong px-4 text-[14px] font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
    >
      Back to top
      <ArrowUp size={15} weight="bold" className="transition-transform group-hover:-translate-y-0.5" />
    </MagneticButton>
  );
}
