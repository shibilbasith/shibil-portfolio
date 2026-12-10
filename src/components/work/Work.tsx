import { projects } from "@/content/site";
import { Doodle } from "@/components/doodle/Doodle";
import { Reveal } from "@/components/ui/Reveal";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { MoreBuilds } from "./MoreBuilds";
import { ProjectCard } from "./ProjectCard";
import { ProjectStack } from "./ProjectStack";

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="mx-auto max-w-[1400px] px-5 py-16 md:px-10 md:py-28">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <div id="work-title">
          <RevealHeading
            segments={["Selected work"]}
            className="font-display text-[clamp(3rem,8vw,6.25rem)] font-bold leading-[0.95] tracking-[-0.04em] text-ink"
          />
        </div>
        <div className="flex items-center gap-1 pb-3 text-pen max-sm:hidden md:pb-5">
          <Doodle name="arrowLeft" className="h-8 w-16 -rotate-12" delay={0.6} />
          <Reveal delay={0.9} y={8}>
            <span className="inline-block rotate-[-2deg] font-hand text-[24px] leading-none md:text-[26px]">
              with sketches of how each system works
            </span>
          </Reveal>
        </div>
      </div>

      <div className="mt-10 md:mt-16">
        <ProjectStack>
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </ProjectStack>
      </div>

      <div className="mt-20 md:mt-36">
        <RevealHeading
          as="h3"
          segments={["More things I've built"]}
          className="font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-none tracking-[-0.035em] text-ink"
        />
        <div className="mt-6 md:mt-8">
          <MoreBuilds />
        </div>
      </div>
    </section>
  );
}
