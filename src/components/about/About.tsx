import { ArrowUpRight, GraduationCap, MapPin } from "@phosphor-icons/react/dist/ssr";
import { about, profile } from "@/content/site";
import { brand, usableHex } from "@/lib/brands";
import { Annotate } from "@/components/doodle/Annotate";
import { Doodle } from "@/components/doodle/Doodle";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { AwardStamps } from "./AwardStamps";
import { BentoTile } from "./BentoTile";
import { CountUp } from "./CountUp";
import { PromptTicker } from "./PromptTicker";
import { Toolbox, type ToolboxTool } from "./Toolbox";

export function About() {
  // logos resolve here (server) so the client box doesn't bundle all of simple-icons
  const tools: ToolboxTool[] = about.toolbox.tools.map((t) => {
    const b = brand(t.icon);
    return { name: t.name, path: b?.path ?? null, hex: b ? usableHex(b.hex) : null, tone: t.tone };
  });

  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto max-w-[1400px] px-5 py-16 md:px-10 md:py-28">
      <div id="about-title">
        <RevealHeading
          segments={[
            "Learning by",
            { text: "building", after: ".", annotate: { type: "circle", tone: "pen", delay: 900, padding: [2, 8], strokeWidth: 2.4 } },
          ]}
          className="max-w-[15ch] font-display text-[clamp(3rem,8vw,6.25rem)] font-bold leading-[0.95] tracking-[-0.04em] text-ink"
        />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-3 md:mt-16 md:auto-rows-[minmax(200px,auto)] md:grid-cols-2 md:gap-4 lg:grid-cols-4">
        {/* Bio */}
        <BentoTile className="flex flex-col justify-between gap-8 bg-card md:gap-10 md:col-span-2 lg:row-span-2 lg:p-9">
          <div className="space-y-5 text-[18px] font-medium leading-[1.45] tracking-[-0.01em] text-ink sm:text-[20px] md:space-y-6 md:text-[23px]">
            <p>
              {about.bio[0].before}
              <Annotate type="underline" tone="pen" delay={500}>
                {about.bio[0].mark}
              </Annotate>
              {about.bio[0].after}
            </p>
            <p className="text-ink-2">
              {about.bio[1].before}
              <Annotate type="highlight" tone="marker" delay={1100} iterations={1}>
                <span className="text-ink">{about.bio[1].mark}</span>
              </Annotate>
              {about.bio[1].after}
            </p>
          </div>
          <div className="flex items-end justify-between gap-4">
            <p className="flex items-center gap-2 text-[15px] text-ink-3">
              <MapPin size={18} weight="bold" className="text-pen" />
              {profile.location}
            </p>
            <Doodle name="smiley" className="size-11 shrink-0 text-pen md:size-14" delay={0.4} />
          </div>
        </BentoTile>

        {/* Years */}
        <BentoTile delay={0.06} spotlight="var(--on-pen)" className="flex items-end justify-between gap-4 border-transparent bg-pen text-on-pen md:flex-col md:items-stretch">
          <div className="flex items-start justify-between">
            <span className="font-display text-[80px] font-extrabold leading-[0.8] tracking-[-0.05em] md:text-[112px]">
              <CountUp to={about.years} suffix="+" />
            </span>
            <Doodle name="sparkle" className="size-9 max-md:hidden" delay={0.9} />
          </div>
          <p className="max-w-[18ch] text-[15px] font-medium leading-snug opacity-90 max-md:text-right md:text-[16px]">years shipping production software</p>
        </BentoTile>

        {/* Education */}
        <BentoTile delay={0.12} className="paper-dots flex items-start gap-4 bg-card md:flex-col md:justify-between md:gap-0">
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line-strong text-ink md:size-12">
            <GraduationCap size={24} weight="bold" />
          </span>
          <div>
            <p className="font-display text-[20px] font-bold leading-tight tracking-tight text-ink md:text-[22px]">{about.education.degree}</p>
            <p className="mt-1 text-[14.5px] leading-snug text-ink-2">{about.education.school}</p>
            <p className="mt-2 font-mono text-[12.5px] text-ink-3">{about.education.period}</p>
          </div>
        </BentoTile>

        {/* Award */}
        <BentoTile delay={0.08} spotlight="var(--ink)" className="flex flex-col justify-between gap-5 border-transparent bg-marker md:gap-6 text-marker-ink md:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-[24px] font-bold leading-tight tracking-tight md:text-[30px]">
                {about.award.title}
              </p>
              <p className="mt-1 text-[15px] font-medium opacity-75">Four times in a row at {about.award.org}</p>
            </div>
            <Doodle name="crown" className="size-10 shrink-0 md:size-12" delay={1.3} />
          </div>
          <AwardStamps periods={about.award.periods} />
        </BentoTile>

        {/* Now building */}
        <BentoTile delay={0.06} className="paper-grid flex flex-col justify-between gap-6 bg-paper-2 md:col-span-2">
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="font-hand text-[24px] leading-none text-pen">now building</p>
              <MagneticButton
                href={about.now.href}
                external
                className="items-center rounded-full px-3 py-1.5 text-[14px] font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
                innerClassName="gap-1"
              >
                GitHub <ArrowUpRight size={14} weight="bold" />
              </MagneticButton>
            </div>
            <p className="mt-3 font-display text-[26px] font-bold leading-none tracking-tight text-ink md:text-[30px]">{about.now.name}</p>
            <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-2 md:text-[15.5px]">{about.now.blurb}</p>
          </div>
          <PromptTicker prompts={about.now.prompts} />
        </BentoTile>

        {/* Toolbox: press the box to unpack it */}
        <BentoTile delay={0.1} className="flex flex-col gap-4 bg-card max-sm:hidden sm:flex-row sm:items-end sm:justify-between md:col-span-2">
          <div className="flex flex-col gap-4 self-stretch sm:justify-between">
            <div>
              <p className="font-hand text-[24px] leading-none text-pen">{about.toolbox.label}</p>
              <p className="mt-3 font-display text-[30px] font-bold leading-none tracking-tight text-ink">
                {about.toolbox.title}
              </p>
            </div>
            <span className="w-fit rounded-full border border-line-strong px-3 py-1 font-mono text-[12.5px] text-ink-3">
              {tools.length} tools
            </span>
          </div>
          <Toolbox
            tools={tools}
            hint={about.toolbox.hint}
            className="mx-auto max-w-[300px] sm:mx-0 sm:w-[300px] sm:shrink-0"
          />
        </BentoTile>
      </div>
    </section>
  );
}
