import { Briefcase, Flask, Trophy } from "@phosphor-icons/react/dist/ssr";
import { about, experience } from "@/content/site";
import { Annotate } from "@/components/doodle/Annotate";
import { Reveal } from "@/components/ui/Reveal";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { experienceScenes } from "@/lib/scenes";
import { ExperienceStage } from "./ExperienceStage";
import { ScrollLine } from "./ScrollLine";

function Point({ text, i, idx }: { text: string; i: number; idx: number }) {
  return (
    <li className="relative" data-exp-point={idx}>
      <Reveal delay={0.04 * (i % 3)} y={18} amount={0.6}>
        <span aria-hidden="true" className="exp-dot absolute -left-8 top-[1.55rem] grid size-5 place-items-center rounded-full border-2 border-pen bg-paper md:-left-12 md:top-[1.65rem] md:size-7">
          <span className="size-1.5 rounded-full bg-pen md:size-2" />
        </span>
        <p className="py-4 text-[17px] leading-[1.6] text-ink-2 md:text-[19px]">{text}</p>
      </Reveal>
    </li>
  );
}

export function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-title" className="mx-auto max-w-[1400px] px-5 py-20 md:px-10 md:py-28 [@media(min-width:1024px)_and_(min-height:760px)]:pb-4">
      <div id="exp-title">
        <RevealHeading
          segments={["Where I work"]}
          className="font-display text-[clamp(3rem,8vw,6.25rem)] font-bold leading-[0.95] tracking-[-0.04em] text-ink"
        />
      </div>

      <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <Reveal className="lg:sticky lg:top-28">
            <div className="rounded-[28px] border border-line bg-card p-7">
              <span className="grid size-12 place-items-center rounded-full bg-ink text-paper">
                <Briefcase size={22} weight="bold" />
              </span>
              <p className="mt-6 font-display text-[28px] font-bold leading-[1.05] tracking-tight text-ink">
                {experience.company}
              </p>
              <p className="mt-2 text-[16px] text-ink-2">{experience.role}</p>
              <p className="mt-5 flex flex-wrap items-center gap-x-3.5 font-mono text-[13px] text-ink-3">
                <span>{experience.start} to</span>
                <Annotate type="circle" tone="pen" delay={700} padding={[3, 7]} iterations={1}>
                  <span className="text-ink">present</span>
                </Annotate>
              </p>
              <p className="mt-1 font-mono text-[13px] text-ink-3">{experience.place}</p>
              <div className="mt-7 flex items-center gap-3 rounded-2xl bg-marker px-4 py-3 text-marker-ink">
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
            <ul>
              {experience.points.map((p, i) => (
                <Point key={i} text={p} i={i} idx={i} />
              ))}
            </ul>
            <div className="mt-10 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-pen text-on-pen">
                <Flask size={19} weight="bold" />
              </span>
              <h3 className="font-display text-[26px] font-bold tracking-tight text-ink">R&amp;D team</h3>
            </div>
            <ul className="mt-2">
              {experience.rnd.map((p, i) => (
                <Point key={i} text={p} i={i} idx={experience.points.length + i} />
              ))}
            </ul>
          </ScrollLine>
        </div>
      </div>
    </section>
  );
}
