"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "motion/react";
import { cn } from "@/lib/cn";

type Common = {
  children: ReactNode;
  className?: string;
  /** Classes for the inner span that carries the content (defaults to a gap-2 flex row). */
  innerClassName?: string;
  strength?: number;
};

type AnchorProps = Common &
  Omit<HTMLMotionProps<"a">, keyof Common | "style" | "ref"> & {
    href: string;
    external?: boolean;
  };

type ButtonProps = Common &
  Omit<HTMLMotionProps<"button">, keyof Common | "style" | "ref"> & {
    href?: undefined;
    external?: never;
  };

/**
 * A link or button that leans toward the cursor and springs back.
 * Renders an <a> when `href` is given, otherwise a <button>. Pointer physics run on motion values only.
 */
export function MagneticButton(props: AnchorProps | ButtonProps) {
  const { children, className, innerClassName, strength = 0.35, onPointerMove, onPointerLeave, ...rest } = props;
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 15, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 15, mass: 0.4 });
  const ix = useTransform(sx, (v) => v * 0.45);
  const iy = useTransform(sy, (v) => v * 0.45);

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    (onPointerMove as ((e: React.PointerEvent<HTMLElement>) => void) | undefined)?.(e);
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onLeave = (e: React.PointerEvent<HTMLElement>) => {
    (onPointerLeave as ((e: React.PointerEvent<HTMLElement>) => void) | undefined)?.(e);
    x.set(0);
    y.set(0);
  };

  const shared = {
    onPointerMove: onMove,
    onPointerLeave: onLeave,
    style: { x: sx, y: sy },
    whileTap: { scale: 0.96 },
    className: cn("group relative inline-flex select-none", className),
  };
  const inner = (
    <motion.span style={{ x: ix, y: iy }} className={cn("inline-flex items-center gap-2", innerClassName)}>
      {children}
    </motion.span>
  );

  if (rest.href !== undefined) {
    const { external, ...anchor } = rest as Omit<AnchorProps, keyof Common>;
    return (
      <motion.a
        ref={ref as React.Ref<HTMLAnchorElement>}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener" : undefined}
        {...anchor}
        {...shared}
      >
        {inner}
      </motion.a>
    );
  }

  const { external: _e, ...button } = rest as Omit<ButtonProps, keyof Common>;
  void _e;
  return (
    <motion.button ref={ref as React.Ref<HTMLButtonElement>} type="button" {...button} {...shared}>
      {inner}
    </motion.button>
  );
}
