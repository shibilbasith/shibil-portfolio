"use client";

import { createContext, useContext, useRef, type ReactNode, type RefObject } from "react";

const BoundsContext = createContext<RefObject<HTMLElement | null> | null>(null);

/** The hero <section>; exposes its box so stickers can be dragged anywhere inside it. */
export function HeroShell({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <BoundsContext.Provider value={ref}>
      <section ref={ref} id={id} className={className}>
        {children}
      </section>
    </BoundsContext.Provider>
  );
}

export function useHeroBounds() {
  return useContext(BoundsContext);
}
