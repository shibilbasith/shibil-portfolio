"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/*
  Choreography: a water drop settles on a giant word, glides across it, widens,
  stretches until it pinches in two, rests, then the halves merge and it glides home.
  Positions are fractions of the word's box (x of its width, y of its height); sizes
  are fractions of its width. Durations are seconds (GSAP).
*/
const DROP_SIZE = 0.3;
/** The satellite shares the drop's box; this is its scale once it has split off. */
const SATELLITE_SCALE = 0.4;
const REST_Y = 0.6;

const SPOT = {
  enter: 0.38,
  home: 0.44,
  far: 0.74,
  widen: 0.5,
  stretch: 0.48,
  splitMain: 0.7,
  splitSatellite: 0.2,
  splitSatelliteBirth: 0.4,
  absorb: 0.64,
} as const;

/** Squash + stretch per beat: sx/sy multiply the drop's width/height, r tilts it (deg). */
const SHAPE = {
  enter: { sx: 1.32, sy: 0.78, r: -22 },
  round: { sx: 1, sy: 1, r: 0 },
  glide: { sx: 1.08, sy: 0.94 },
  jiggle: { sx: 0.93, sy: 1.07 },
  widen: { sx: 1.42, sy: 0.84 },
  stretch: { sx: 1.72, sy: 0.72 },
  absorb: { sx: 1.12, sy: 0.9 },
  breathe: { sy: 1.03 },
} as const;

export const GLASS_DURATION = {
  enter: 1.5,
  glide: 1.9,
  jiggleIn: 0.25,
  jiggleOut: 0.6,
  widen: 1.4,
  stretch: 1,
  split: 1.1,
  rest: 1.6,
  absorb: 0.6,
  settle: 0.8,
  home: 1.4,
} as const;

export const GLASS_EASE = {
  /** liquid moving under its own weight */
  drift: "sine.inOut",
  squash: "sine.out",
  /** surface tension snapping a drop back to round */
  wobble: "elastic.out(1, 0.42)",
  split: "elastic.out(1, 0.5)",
  absorb: "power2.in",
} as const;

type GlassWordProps = {
  /** The word the glass rolls over. Keep it short (about 4 to 7 characters). */
  word: string;
  /** Controlled playback. Leave undefined to let the built-in toggle own it. */
  playing?: boolean;
  /** Initial playback when uncontrolled. */
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Show the pause / play pill (needed for WCAG 2.2.2 unless you render your own). */
  controls?: boolean;
  className?: string;
};

/**
 * A giant word with a liquid-glass drop rolling over it, magnifying the letters it
 * passes. The drop enters once when scrolled into view, then loops; it pauses off
 * screen, with the toggle, and never moves under prefers-reduced-motion.
 * Styling lives in globals.css (`.glass-*`, `--glass-*`).
 */
export function GlassWord({
  word,
  playing: playingProp,
  defaultPlaying = true,
  onPlayingChange,
  controls = true,
  className,
}: GlassWordProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);
  const mainRef = useRef<HTMLSpanElement>(null);
  const satelliteRef = useRef<HTMLSpanElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const inViewRef = useRef(false);

  const [ownPlaying, setOwnPlaying] = useState(defaultPlaying);
  const playing = playingProp ?? ownPlaying;
  const playingRef = useRef(playing);

  const sync = useCallback(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (inViewRef.current && playingRef.current) tl.play();
    else tl.pause();
  }, []);

  useEffect(() => {
    playingRef.current = playing;
    sync();
  }, [playing, sync]);

  useEffect(() => {
    const stage = stageRef.current;
    const ink = inkRef.current;
    const main = mainRef.current;
    const satellite = satelliteRef.current;
    if (!stage || !ink || !main || !satellite) return;

    let cancelled = false;
    const mm = gsap.matchMedia();

    const build = () => {
      if (cancelled) return;
      mm.revert();

      // The word's box in cqw (% of stage width): every position below is relative to it.
      const unit = stage.clientWidth / 100;
      const box = {
        left: ink.offsetLeft / unit,
        top: ink.offsetTop / unit,
        width: ink.offsetWidth / unit,
        height: ink.offsetHeight / unit,
      };
      const d = box.width * DROP_SIZE;
      const at = (fx: number, fy = REST_Y) => ({
        "--cx": box.left + box.width * fx,
        "--cy": box.top + box.height * fy,
      });
      const shape = (s: { sx?: number; sy?: number; r?: number }) => ({
        ...(s.sx !== undefined && { "--sx": s.sx }),
        ...(s.sy !== undefined && { "--sy": s.sy }),
        ...(s.r !== undefined && { "--r": s.r }),
      });

      gsap.set([main, satellite], { "--d": d, ...shape(SHAPE.round), "--s": 1 });
      gsap.set(main, at(SPOT.home));
      gsap.set(satellite, { ...at(SPOT.splitSatelliteBirth), "--s": SATELLITE_SCALE, autoAlpha: 0 });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const D = GLASS_DURATION;
        const E = GLASS_EASE;

        const loop = gsap
          .timeline({ repeat: -1, defaults: { ease: E.drift } })
          // glide right, leaning into the motion
          .to(main, { ...at(SPOT.far), duration: D.glide }, "glide")
          .to(main, { ...shape(SHAPE.glide), duration: D.glide / 2, yoyo: true, repeat: 1 }, "glide")
          // bump to a stop
          .to(main, { ...shape(SHAPE.jiggle), duration: D.jiggleIn, ease: E.squash })
          .to(main, { ...shape(SHAPE.round), duration: D.jiggleOut, ease: E.wobble })
          // drift back, spreading out
          .to(main, { ...at(SPOT.widen, REST_Y + 0.02), ...shape(SHAPE.widen), duration: D.widen })
          .to(main, { ...at(SPOT.stretch), ...shape(SHAPE.stretch), duration: D.stretch })
          // pinch in two: the satellite is born hidden under the stretched drop
          .set(satellite, { ...at(SPOT.splitSatelliteBirth), "--s": SATELLITE_SCALE * 1.3, autoAlpha: 1 }, "split")
          .to(main, { ...at(SPOT.splitMain), ...shape(SHAPE.round), "--s": 0.86, duration: D.split, ease: E.split }, "split")
          .to(satellite, { ...at(SPOT.splitSatellite, REST_Y + 0.06), "--s": SATELLITE_SCALE, duration: D.split, ease: E.split }, "split")
          // rest, breathing
          .to([main, satellite], { ...shape(SHAPE.breathe), duration: D.rest / 2, yoyo: true, repeat: 1 })
          // the satellite rolls back in and is absorbed
          .to(satellite, { ...at(SPOT.absorb), "--s": SATELLITE_SCALE * 0.7, duration: D.absorb, ease: E.absorb }, "absorb")
          .set(satellite, { autoAlpha: 0 })
          .to(main, { ...shape(SHAPE.absorb), "--s": 1, duration: D.absorb * 0.6, ease: E.squash }, `absorb+=${D.absorb * 0.5}`)
          .to(main, { ...shape(SHAPE.round), duration: D.settle, ease: E.wobble })
          .to(main, { ...at(SPOT.home), duration: D.home }, `-=${D.settle * 0.5}`);

        const tl = gsap
          .timeline({ paused: true })
          .fromTo(
            main,
            { ...at(SPOT.enter), ...shape(SHAPE.enter) },
            { ...at(SPOT.home), ...shape(SHAPE.round), duration: D.enter, ease: E.wobble },
          )
          .add(loop);
        tlRef.current = tl;

        // play only while on screen; the entrance runs once, later visits resume the loop
        const st = ScrollTrigger.create({
          trigger: stage,
          start: "top 85%",
          end: "bottom top",
          onToggle: (self) => {
            inViewRef.current = self.isActive;
            sync();
          },
        });
        inViewRef.current = st.isActive;
        sync();

        return () => {
          st.kill();
          tl.kill();
          tlRef.current = null;
          inViewRef.current = false;
        };
      });
    };

    // measure with the real font, not the fallback
    document.fonts.ready.then(build);
    return () => {
      cancelled = true;
      mm.revert();
    };
  }, [word, sync]);

  const toggle = () => {
    const next = !playing;
    if (playingProp === undefined) setOwnPlaying(next);
    onPlayingChange?.(next);
  };

  return (
    <div className={cn("relative", className)} data-state={playing ? "playing" : "paused"}>
      <div ref={stageRef} className="glass-stage">
        <p className="glass-word text-ink">
          <span ref={inkRef}>{word}</span>
        </p>
        <Drop ref={satelliteRef} word={word} style={{ opacity: 0, visibility: "hidden" }} />
        <Drop ref={mainRef} word={word} />
      </div>

      {controls && (
        <button
          type="button"
          onClick={toggle}
          className="mt-4 hidden min-h-11 items-center gap-2 rounded-full border border-line-strong bg-card px-4 text-[14px] font-medium text-ink transition-colors hover:bg-ink hover:text-paper motion-reduce:hidden! [.js_&]:inline-flex"
        >
          {playing ? <Pause size={16} weight="bold" aria-hidden="true" /> : <Play size={16} weight="bold" aria-hidden="true" />}
          {playing ? "Pause animation" : "Play animation"}
        </button>
      )}
    </div>
  );
}

function Drop({ word, style, ref }: { word: string; style?: CSSProperties; ref: React.Ref<HTMLSpanElement> }) {
  return (
    <span ref={ref} aria-hidden="true" className="glass-drop" style={style}>
      <span className="glass-drop__shade" />
      <span className="glass-drop__shape">
        <span className="glass-drop__view">
          <span className="glass-drop__copy glass-word">{word}</span>
        </span>
        <span className="glass-drop__sheen" />
      </span>
    </span>
  );
}
