"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Annotate } from "@/components/doodle/Annotate";

type AnnotateProps = Omit<ComponentProps<typeof Annotate>, "children">;
/** `after` is glued to the annotated word with no space (e.g. trailing punctuation) and stays outside the doodle. */
export type HeadingSegment = string | { text: string; annotate: AnnotateProps; after?: string };

/**
 * Section heading whose words slide up out of a mask, one after another.
 * Words are rendered by React (no DOM splitting), so annotated words stay React-owned.
 * An annotated segment gets its rough-notation doodle outside the mask, so it is not clipped.
 */
export function RevealHeading({
  segments,
  as = "h2",
  className,
  delay = 0,
}: {
  segments: HeadingSegment[];
  as?: "h1" | "h2" | "h3";
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  let index = 0;

  const word = (w: string, key: string) => {
    const i = index++;
    return (
      <span key={key} className="inline-block overflow-hidden pb-[0.08em] align-bottom -mb-[0.08em]">
        <motion.span
          className="inline-block will-change-transform"
          variants={{
            hidden: { y: "108%", rotate: 4 },
            shown: {
              y: "0%",
              rotate: 0,
              transition: { duration: 0.95, delay: delay + i * 0.07, ease: [0.16, 1, 0.3, 1] },
            },
          }}
        >
          {w}
        </motion.span>
      </span>
    );
  };

  return (
    <Tag
      className={cn("text-balance", className)}
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
    >
      {segments.map((seg, si) => {
        if (typeof seg === "string") {
          const words = seg.split(" ").filter(Boolean);
          return (
            <Fragment key={si}>
              {words.map((w, wi) => (
                <Fragment key={wi}>
                  {word(w, `${si}-${wi}`)}
                  {wi < words.length - 1 ? " " : null}
                </Fragment>
              ))}
              {si < segments.length - 1 ? " " : null}
            </Fragment>
          );
        }
        return (
          <Fragment key={si}>
            <Annotate {...seg.annotate}>{word(seg.text, `${si}-w`)}</Annotate>
            {seg.after ? word(seg.after, `${si}-a`) : null}
            {si < segments.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </Tag>
  );
}
