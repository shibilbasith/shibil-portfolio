import fs from "node:fs";
import path from "node:path";
import { ArrowUpRight, ArrowDown } from "@phosphor-icons/react/dist/ssr";
import { hero, profile } from "@/content/site";
import { brand } from "@/lib/brands";
import { Annotate } from "@/components/doodle/Annotate";
import { Doodle } from "@/components/doodle/Doodle";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";
import { HeroShell } from "./HeroShell";
import { KineticName } from "./KineticName";
import { StickerBoard, type BrandMark } from "./StickerBoard";

const mark = (slug: string): BrandMark => {
  const b = brand(slug);
  return b ? { path: b.path, hex: b.hex, title: b.title } : null;
};

export function Hero() {
  // Drop a portrait at public/me.jpg and it replaces the monogram automatically.
  const hasPhoto = fs.existsSync(path.join(process.cwd(), "public", "me.jpg"));

  return (
    <HeroShell
      id="top"
      className="relative mx-auto grid min-h-[100dvh] max-w-[1400px] grid-cols-1 content-center gap-x-6 gap-y-8 overflow-x-clip px-5 pb-12 pt-24 sm:gap-y-10 sm:pb-14 sm:pt-28 md:px-10 lg:grid-cols-12 lg:pt-24"
    >
      <div className="relative z-[1] lg:col-span-8">
        <div className="mb-2 flex items-end gap-1 pl-1 text-pen md:mb-3">
          <Reveal onLoad delay={0.9} y={10}>
            <span className="inline-block -rotate-3 font-hand text-[28px] leading-none md:text-[32px]">hey, I&apos;m</span>
          </Reveal>
          <Doodle name="arrowDown" immediate delay={1.15} className="h-12 w-7 translate-y-5 md:h-14" />
        </div>

        <div className="relative">
          <KineticName first={profile.first} last={profile.last} />
          <Doodle
            name="sparkle"
            immediate
            delay={1.5}
            className="absolute -top-1 left-[2.6em] size-[0.2em] text-pen max-md:hidden"
            style={{ fontSize: "clamp(4.4rem, 15.5vw, 11.25rem)" }}
          />
          <Doodle
            name="burst"
            immediate
            delay={1.7}
            className="absolute bottom-[0.1em] right-[4%] hidden size-12 text-pen lg:block"
          />
        </div>

        <Reveal onLoad delay={0.55}>
          <p className="mt-6 max-w-[34ch] text-[18px] leading-[1.45] text-ink-2 md:mt-9 md:text-[23px]">
            {hero.lead}{" "}
            <Annotate type="highlight" tone="marker" delay={1400} iterations={1} duration={700}>
              <span className="text-ink">{hero.highlight}</span>
            </Annotate>{" "}
            {hero.tail}
          </p>
        </Reveal>

        <Reveal onLoad delay={0.7}>
          <div className="mt-7 flex flex-wrap items-center gap-3 md:mt-10">
            <MagneticButton
              href={`mailto:${profile.email}`}
              className="h-[52px] items-center rounded-full bg-ink px-6 sm:px-7 text-[16px] font-medium text-paper transition-colors duration-300 hover:bg-pen hover:text-on-pen"
            >
              Email me
              <ArrowUpRight size={18} weight="bold" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </MagneticButton>
            <MagneticButton
              href="#work"
              className="h-[52px] items-center rounded-full border border-line-strong px-5 sm:px-6 text-[16px] font-medium text-ink transition-colors hover:border-ink"
            >
              See work
              <ArrowDown size={17} weight="bold" className="transition-transform duration-300 group-hover:translate-y-0.5" />
            </MagneticButton>
          </div>
        </Reveal>
      </div>

      <div className="relative h-[400px] sm:h-[500px] lg:col-span-4 lg:h-[560px]">
        <StickerBoard
          photo={hasPhoto ? "/me.jpg" : null}
          brands={{
            react: mark("react"),
            mcp: mark("modelcontextprotocol"),
            claude: mark("claude"),
            node: mark("nodedotjs"),
          }}
        />
        <div className="pointer-events-none absolute -bottom-6 left-[18%] flex items-start gap-1 text-ink-3 sm:left-[24%] lg:-bottom-4 lg:left-[16%]">
          <Doodle name="arrowUpRight" immediate delay={2} className="size-9 -scale-x-100 rotate-[200deg]" strokeWidth={1.8} />
          <span className="mt-6 -rotate-2 font-hand text-[22px] leading-none">go on, drag them around</span>
        </div>
      </div>
    </HeroShell>
  );
}
