"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { Trophy } from "@phosphor-icons/react";
import { useHeroBounds } from "./HeroShell";
import { cn } from "@/lib/cn";
import { useMediaQuery } from "@/lib/useMediaQuery";

export type BrandMark = { path: string; hex: string; title: string } | null;

function Sticker({
  id,
  children,
  className,
  rotate,
  delay,
  z,
  onLift,
  label,
  heavy = false,
}: {
  heavy?: boolean;
  id: string;
  children: ReactNode;
  className?: string;
  rotate: number;
  delay: number;
  z: number;
  onLift: (id: string) => void;
  label: string;
}) {
  const reduce = useReducedMotion();
  const bounds = useHeroBounds();
  const coarse = useMediaQuery("(pointer: coarse)");
  // Big pieces stay put on touch screens so they never trap page scrolling.
  const draggable = !(heavy && coarse);
  return (
    <motion.div
      drag={draggable}
      dragConstraints={bounds ?? undefined}
      dragElastic={0.18}
      dragTransition={{ power: 0.25, timeConstant: 220, bounceStiffness: 320, bounceDamping: 18 }}
      onPointerDown={() => onLift(id)}
      initial={reduce ? false : { scale: 0, rotate: rotate - 25, opacity: 0 }}
      animate={{ scale: 1, rotate, opacity: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 16, delay: reduce ? 0 : delay }}
      whileHover={{ scale: 1.06, rotate: rotate + 5 }}
      whileDrag={{ scale: 1.14, rotate: rotate - 7 }}
      style={{ zIndex: z }}
      className={cn(
        "absolute select-none",
        draggable && "cursor-grab touch-none active:cursor-grabbing",
        className,
      )}
      role="img"
      aria-label={label}
    >
      {children}
    </motion.div>
  );
}

function Logo({ mark, className, colored = true }: { mark: BrandMark; className?: string; colored?: boolean }) {
  if (!mark) return null;
  return (
    <svg viewBox="0 0 24 24" className={className} fill={colored ? mark.hex : "currentColor"} aria-hidden="true">
      <path d={mark.path} />
    </svg>
  );
}

/** Polaroid + die-cut stickers that visitors can throw around the hero. */
export function StickerBoard({
  photo,
  brands,
}: {
  photo: string | null;
  brands: { react: BrandMark; mcp: BrandMark; claude: BrandMark; node: BrandMark };
}) {
  const [order, setOrder] = useState<string[]>(["polaroid", "node", "react", "mcp", "claude", "seal"]);
  const lift = (id: string) => setOrder((o) => [...o.filter((x) => x !== id), id]);
  const z = (id: string) => 10 + order.indexOf(id);

  return (
    <div className="absolute inset-0">
      {/* Polaroid */}
      <Sticker
        id="polaroid"
        heavy
        label="Polaroid photo of Shibil"
        rotate={-5}
        delay={0.75}
        z={z("polaroid")}
        onLift={lift}
        className="left-1/2 top-1/2 -ml-[104px] -mt-[136px] sm:-ml-[128px] sm:-mt-[160px]"
      >
        <div className="sticker-shadow relative w-[208px] rounded-[6px] bg-[#fdfdfb] p-3 pb-12 sm:w-[256px] sm:pb-14">
          <span className="tape absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 rotate-[-4deg]" />
          <div className="relative aspect-[4/4.4] overflow-hidden rounded-[3px] bg-pen">
            {photo ? (
              <Image
                src={photo}
                alt="Portrait of Shibil Basith"
                fill
                priority
                sizes="256px"
                className="pointer-events-none object-cover"
                draggable={false}
              />
            ) : (
              <div className="paper-dots relative grid h-full w-full place-items-center text-on-pen">
                <span className="font-display text-[104px] font-extrabold leading-none tracking-[-0.06em]">SB</span>
                <svg viewBox="0 0 40 40" className="absolute right-5 top-5 size-7" aria-hidden="true">
                  <path
                    d="M20 3 C 21 14, 25 18, 37 20 C 25 22, 21 26, 20 37 C 19 26, 15 22, 3 20 C 15 18, 19 14, 20 3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>
          <p className="absolute inset-x-0 bottom-3 text-center font-hand text-[22px] leading-none sm:text-[25px] text-[#15161a]">
            shibil, full-stack @ ioss
          </p>
        </div>
      </Sticker>

      {/* Award seal with rotating circular text */}
      <Sticker
        id="seal"
        label="Four-time Best React and Node Developer award"
        rotate={10}
        delay={1.0}
        z={z("seal")}
        onLift={lift}
        className="left-[2%] top-[1%] sm:left-[6%]"
      >
        <div className="sticker-shadow relative grid size-[104px] place-items-center rounded-full bg-pen sm:size-[118px] text-on-pen ring-[5px] ring-[#fdfdfb]">
          <svg viewBox="0 0 120 120" className="spin-slow absolute inset-0 size-full" aria-hidden="true">
            <defs>
              <path id="seal-circle" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
            </defs>
            <text className="fill-current font-mono text-[10px] font-semibold uppercase">
              <textPath href="#seal-circle" textLength="272" lengthAdjust="spacing">
                Best React & Node Dev * 4x award *
              </textPath>
            </text>
          </svg>
          <div className="flex flex-col items-center">
            <Trophy size={26} weight="fill" />
            <span className="font-display text-[22px] font-extrabold leading-none">4x</span>
          </div>
        </div>
      </Sticker>

      {/* React */}
      <Sticker
        id="react"
        label="React sticker"
        rotate={-12}
        delay={1.1}
        z={z("react")}
        onLift={lift}
        className="right-[2%] top-[6%] sm:right-[8%] lg:right-[0%]"
      >
        <div className="sticker-shadow grid size-[72px] place-items-center rounded-full bg-[#15161a] sm:size-[84px] ring-[5px] ring-[#fdfdfb]">
          <motion.span
            className="block"
            whileHover={{ rotate: 180 }}
            transition={{ type: "spring", stiffness: 120, damping: 10 }}
          >
            <Logo mark={brands.react} className="size-10 sm:size-12" />
          </motion.span>
        </div>
      </Sticker>

      {/* Node */}
      <Sticker
        id="node"
        label="Node.js sticker"
        rotate={9}
        delay={1.2}
        z={z("node")}
        onLift={lift}
        className="right-[0%] top-[44%] sm:right-[4%] lg:-right-[3%]"
      >
        <div className="sticker-shadow flex items-center gap-2 rounded-2xl bg-[#fdfdfb] px-3.5 py-2.5">
          <Logo mark={brands.node} className="size-6" />
          <span className="font-mono text-[13px] font-semibold text-[#15161a]">node.js</span>
        </div>
      </Sticker>

      {/* MCP */}
      <Sticker
        id="mcp"
        label="MCP builder sticker"
        rotate={-7}
        delay={1.3}
        z={z("mcp")}
        onLift={lift}
        className="bottom-[13%] left-[0%] sm:left-[4%] lg:-left-[6%]"
      >
        <div className="sticker-shadow flex flex-col items-center gap-1 rounded-2xl bg-[#fdfdfb] px-4 pb-2.5 pt-3 text-[#15161a]">
          <Logo mark={brands.mcp} className="size-8" colored={false} />
          <span className="font-mono text-[11px] font-bold uppercase tracking-wide">MCP builder</span>
        </div>
      </Sticker>

      {/* Claude Code */}
      <Sticker
        id="claude"
        label="Claude Code sticker"
        rotate={5}
        delay={1.4}
        z={z("claude")}
        onLift={lift}
        className="bottom-[3%] right-[6%] sm:right-[12%] lg:right-[2%]"
      >
        <div className="sticker-shadow flex items-center gap-2 rounded-full bg-marker py-2 pl-2.5 pr-4 text-marker-ink ring-[4px] ring-[#fdfdfb]">
          <Logo mark={brands.claude} className="size-6" />
          <span className="text-[14px] font-semibold">Claude Code</span>
        </div>
      </Sticker>
    </div>
  );
}
