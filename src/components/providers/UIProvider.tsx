"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type UIState = {
  doodling: boolean;
  setDoodling: (v: boolean | ((prev: boolean) => boolean)) => void;
};

const UIContext = createContext<UIState | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [doodling, setDoodling] = useState(false);
  const value = useMemo(() => ({ doodling, setDoodling }), [doodling]);
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider>");
  return ctx;
}
