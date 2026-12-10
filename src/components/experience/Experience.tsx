import { Flask, Trophy } from "@phosphor-icons/react/dist/ssr";
import { about, experience } from "@/content/site";
import { Annotate } from "@/components/doodle/Annotate";
import { Reveal } from "@/components/ui/Reveal";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { experienceScenes } from "@/lib/scenes";
import { ExperienceStage } from "./ExperienceStage";
import { ScrollLine } from "./ScrollLine";

type Entry = { title: string; body: string; tags: string[] };

function Point({ entry, i, idx }: { entry: Entry; i: number; idx: number }) {
  return (
    <li className="relative" data-exp-point={idx}>
      <Reveal delay={0.04 * (i % 3)} y={18} amount={0.5}>
        <span aria-hidden="true" className="exp-dot absolute -left-8 top-[1.4rem] z-10 grid size-5 place-items-center rounded-full border-2 border-pen bg-paper md:-left-12 md:top-[1.55rem] md:size-7">
          <span className="size-1.5 rounded-full bg-pen md:size-2" />
        </span>
        <div className="exp-row -ml-3 rounded-2xl border border-transparent px-3 py-3.5 sm:-mx-3 sm:py-4 md:-mx-5 md:px-5 md:py-5">
          <div className="flex items-baseline justify-between gap-4">
            <h4 className="exp-title font-display text-[18px] sm:text-[19px] font-bold leading-[1.25] tracking-[-0.01em] text-ink md:text-[22px]">
              {entry.title}
            </h4>
            <span aria-hidden="true" className="exp-num shrink-0 font-mono text-[12.5px] tabular-nums text-ink-3">
              {String(idx + 1).padStart(2, "0")}
            </span>
          </div>
          <p className="exp-body mt-1.5 max-w-[62ch] text-[15px] leading-[1.6] text-ink-2 sm:text-[16px] md:text-[17px]">{entry.body}</p>
          <ul aria-label="Tools" className="mt-3.5 flex flex-wrap gap-1.5 max-sm:hidden">
            {entry.tags.map((t) => (
              <li
                key={t}
                className="exp-tag rounded-full border border-line px-2.5 py-[3px] font-mono text-[12px] leading-5 text-ink-2"
              >
                {t}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </li>
  );
}

export function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-title" className="mx-auto max-w-[1400px] px-5 py-16 md:px-10 md:py-28 [@media(min-width:1024px)_and_(min-height:760px)]:pb-4">
      <div id="exp-title">
        <RevealHeading
          segments={["Where I work"]}
          className="font-display text-[clamp(3rem,8vw,6.25rem)] font-bold leading-[0.95] tracking-[-0.04em] text-ink"
        />
      </div>

      <div className="mt-10 grid gap-8 md:mt-16 md:gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <Reveal className="lg:sticky lg:top-28">
            <div className="rounded-[24px] border border-line bg-card px-5 py-5 sm:px-6">
              <p className="font-display text-[23px] font-bold leading-[1.05] tracking-tight text-ink sm:text-[26px]">
                {experience.company}
              </p>
              <p className="mt-1 text-[15px] leading-snug text-ink-2">{experience.role}</p>
              <p className="mt-3 flex flex-wrap items-center gap-x-3.5 font-mono text-[13px] text-ink-3">
                <span>{experience.start} to</span>
                <Annotate type="circle" tone="pen" delay={700} padding={[3, 7]} iterations={1}>
                  <span className="text-ink">present</span>
                </Annotate>
              </p>
              <p className="mt-0.5 font-mono text-[13px] text-ink-3">{experience.place}</p>
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-marker px-4 py-2.5 text-marker-ink">
                <Trophy size={20} weight="fill" className="shrink-0" />
                <p className="text-[14px] font-medium leading-snug">
                  {about.award.title}, four times running
                </p>
              </div>
            </div>
            <div className="hidden [@media(min-width:1024px)_and_(min-height:760px)]:block">
              <ExperienceStage scenes={experienceScenes()} />
            </div>
          </Reveal>
        </div>

        {/* bottom room keeps the sticky sketch panel pinned while the last bullets pass */}
        <div className="lg:col-span-8 [@media(min-width:1024px)_and_(min-height:760px)]:pb-[calc(100dvh-500px)]">
          <ScrollLine>
            <ul className="space-y-1">
              {experience.points.map((p, i) => (
                <Point key={p.title} entry={p} i={i} idx={i} />
              ))}
            </ul>
            <Reveal y={14} amount={0.8}>
              <div className="relative mb-2 mt-8 md:mt-12">
                <span
                  aria-hidden="true"
                  className="absolute -left-[38px] top-1/2 z-10 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-pen text-on-pen ring-[6px] ring-paper md:-left-[54px] md:size-10"
                >
                  <Flask size={17} weight="bold" />
                </span>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-y border-dashed border-line-strong py-4">
                  <h3 className="font-display text-[24px] font-bold tracking-tight text-ink md:text-[28px]">R&amp;D team</h3>
                  <p className="font-hand text-[21px] leading-none text-pen">side quests &amp; prototypes</p>
                </div>
              </div>
            </Reveal>
            <ul className="space-y-1">
              {experience.rnd.map((p, i) => (
                <Point key={p.title} entry={p} i={i} idx={experience.points.length + i} />
              ))}
            </ul>
          </ScrollLine>
        </div>
      </div>
    </section>
  );
}
