"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "@phosphor-icons/react";
import { MagneticButton } from "@/components/ui/MagneticButton";

/** The email address as a big mailto link, plus a copy button with handwritten feedback. */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(t);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 md:gap-5">
      <a
        href={`mailto:${email}`}
        className="group relative font-display text-[min(6vw,1.75rem)] font-bold tracking-[-0.03em] text-ink sm:text-[clamp(1.6rem,4.4vw,3.6rem)]"
      >
        {email}
        <span className="absolute -bottom-1 left-0 h-[3px] w-full origin-left scale-x-0 rounded-full bg-pen transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
      </a>
      <div className="relative">
        <MagneticButton
          onClick={copy}
          aria-label="Copy email address"
          className="size-11 items-center justify-center rounded-full border border-line-strong sm:size-12 text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          {state === "copied" ? <Check size={20} weight="bold" /> : <Copy size={20} weight="bold" />}
        </MagneticButton>
        <AnimatePresence>
          {state !== "idle" && (
            <motion.span
              role="status"
              initial={{ opacity: 0, y: 8, rotate: -12, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, rotate: -6, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
              className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap font-hand text-[24px] text-pen"
            >
              {state === "copied" ? "copied!" : "copy failed, use the link"}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
