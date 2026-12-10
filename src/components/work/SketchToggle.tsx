"use client";

import { useId, useState, type ReactNode } from "react";
import { CaretDown, PencilSimpleLine } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

/**
 * Below lg the system sketch is folded away behind a button, so a project card stays
 * short on phones. From lg up the button is gone and the sketch always shows (pure CSS,
 * so there is no flash on desktop before hydration).
 */
export function SketchToggle({ children, className }: { children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-line-strong bg-paper/60 px-4 text-left text-[14.5px] font-medium text-ink transition-colors hover:border-ink lg:hidden"
      >
        <span className="flex items-center gap-2">
          <PencilSimpleLine size={17} weight="bold" className="text-pen" aria-hidden="true" />
          {open ? "Hide the sketch" : "See how it works"}
        </span>
        <CaretDown
          size={16}
          weight="bold"
          aria-hidden="true"
          className={cn("transition-transform duration-300", open && "rotate-180")}
        />
      </button>
      <div id={id} className={cn("h-full lg:block", open ? "mt-3 block lg:mt-0" : "hidden")}>
        {children}
      </div>
    </div>
  );
}
