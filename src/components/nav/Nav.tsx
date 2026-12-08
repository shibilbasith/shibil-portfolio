"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { DownloadSimple, List, PencilSimpleLine, X } from "@phosphor-icons/react";
import { nav, profile } from "@/content/site";
import { useUI } from "@/components/providers/UIProvider";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/cn";

export function Nav() {
  const { doodling, setDoodling } = useUI();
  const reduce = useReducedMotion();
  const [active, setActive] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  // Hide while scrolling down, show on any upward scroll.
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    const next = y > prev && y > 240;
    if (next !== hidden) setHidden(next);
  });

  // Track which section is in the middle of the viewport.
  useEffect(() => {
    const els = nav.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const top = new IntersectionObserver(([e]) => e.isIntersecting && setActive(null), {
      rootMargin: "0px 0px -60% 0px",
    });
    const hero = document.getElementById("top");
    if (hero) top.observe(hero);
    return () => {
      io.disconnect();
      top.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <motion.header
        initial={reduce ? false : { y: -90, opacity: 0 }}
        animate={{ y: hidden && !open ? -96 : 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 30, delay: reduce ? 0 : 0.05 }}
        className="fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4"
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-3 md:h-16"
        >
          <a
            href="#top"
            className="group flex h-11 items-center rounded-full bg-paper/80 px-4 font-display text-[22px] font-bold text-ink backdrop-blur-md"
            aria-label={`${profile.name}, back to top`}
          >
            shibil
            <span className="ml-0.5 inline-block size-2 rounded-full bg-pen transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-2 group-hover:scale-125" />
          </a>

          <ul className="hidden items-center gap-1 rounded-full border border-line bg-card/80 p-1.5 shadow-[0_8px_30px_-12px_rgb(var(--shadow)/0.25)] backdrop-blur-md lg:flex">
            {nav.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={cn(
                    "relative block rounded-full px-4 py-2 text-[14.5px] font-medium transition-colors",
                    active === item.id ? "text-paper" : "text-ink-2 hover:text-ink",
                  )}
                >
                  {active === item.id && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1 rounded-full bg-paper/80 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setDoodling((v) => !v)}
              aria-pressed={doodling}
              aria-label={doodling ? "Stop doodle mode" : "Doodle on the page"}
              title="Doodle on the page"
              className={cn(
                "hidden size-10 place-items-center rounded-full transition-colors active:scale-95 md:grid",
                doodling ? "bg-pen text-on-pen" : "text-ink hover:bg-ink/[0.06]",
              )}
            >
              <PencilSimpleLine size={19} weight="bold" />
            </button>
            <ThemeToggle />
            <a
              href={profile.resume}
              target="_blank"
              rel="noopener"
              className="hidden h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-[14px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper active:scale-[0.98] sm:flex"
            >
              Resume
              <DownloadSimple size={16} weight="bold" />
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="grid size-10 place-items-center rounded-full text-ink hover:bg-ink/[0.06] lg:hidden"
            >
              <List size={20} weight="bold" />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "circle(0% at calc(100% - 40px) 40px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 40px) 40px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 40px) 40px)" }}
            transition={{ duration: reduce ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex flex-col bg-ink px-6 pb-10 pt-5 text-paper"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-[22px] font-bold">
                shibil<span className="ml-0.5 inline-block size-2 rounded-full bg-marker" />
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid size-11 place-items-center rounded-full bg-paper/10"
              >
                <X size={20} weight="bold" />
              </button>
            </div>
            <ul className="mt-14 flex flex-col gap-1">
              {nav.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: reduce ? 0 : 0.15 + i * 0.06, type: "spring", stiffness: 260, damping: 24 }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    className="block py-2 font-display text-5xl font-bold tracking-tight"
                  >
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-3 font-hand text-2xl text-paper/80">
              <a href={profile.resume} target="_blank" rel="noopener" className="underline decoration-marker underline-offset-4">
                resume
              </a>
              <a href={profile.github} target="_blank" rel="noopener" className="underline decoration-marker underline-offset-4">
                github
              </a>
              <a href={profile.linkedin} target="_blank" rel="noopener" className="underline decoration-marker underline-offset-4">
                linkedin
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
