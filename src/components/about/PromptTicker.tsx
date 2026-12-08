"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { Sparkle } from "@phosphor-icons/react";

/** Types out real example questions IndiaLens answers, one after another. */
export function PromptTicker({ prompts }: { prompts: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.6 });
  const reduce = useReducedMotion();
  const [state, setState] = useState({ i: 0, n: 0, deleting: false });

  useEffect(() => {
    if (!inView || reduce) return;
    const full = prompts[state.i];
    let delay = state.deleting ? 18 : 42;
    if (!state.deleting && state.n === full.length) delay = 1900;
    if (state.deleting && state.n === 0) delay = 260;
    const t = setTimeout(() => {
      setState((s) => {
        const text = prompts[s.i];
        if (!s.deleting && s.n < text.length) return { ...s, n: s.n + 1 };
        if (!s.deleting) return { ...s, deleting: true };
        if (s.n > 0) return { ...s, n: s.n - 1 };
        return { i: (s.i + 1) % prompts.length, n: 0, deleting: false };
      });
    }, delay);
    return () => clearTimeout(t);
  }, [state, inView, reduce, prompts]);

  const text = reduce ? prompts[0] : prompts[state.i].slice(0, state.n);

  return (
    <div
      ref={ref}
      className="flex min-h-[52px] items-center gap-3 rounded-full border border-line-strong bg-card py-2 pl-4 pr-5"
    >
      <Sparkle size={18} weight="fill" className="shrink-0 text-pen" />
      <p className="min-w-0 truncate font-mono text-[13.5px] text-ink md:text-[14.5px]" aria-live="off">
        <span className="sr-only">Example question: {prompts[0]}</span>
        <span aria-hidden="true">
          {text}
          <span className="caret ml-px inline-block h-[1.05em] w-[2px] translate-y-[3px] bg-pen" />
        </span>
      </p>
    </div>
  );
}
