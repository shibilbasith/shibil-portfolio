import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { Project } from "@/content/site";
import { diagrams } from "@/content/diagrams";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Doodle } from "@/components/doodle/Doodle";
import { SketchDiagram } from "./SketchDiagram";
import { SketchToggle } from "./SketchToggle";
import { cn } from "@/lib/cn";

const tints: Record<Project["tint"], string> = {
  card: "bg-card",
  pen: "bg-[color-mix(in_oklab,var(--pen)_7%,var(--card))]",
  marker: "bg-[color-mix(in_oklab,var(--marker)_20%,var(--card))]",
  paper: "bg-paper-2",
};

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article
      aria-labelledby={`${project.slug}-title`}
      className={cn(
        "grid gap-6 rounded-[28px] border border-line p-5 shadow-[0_30px_60px_-40px_rgb(var(--shadow)/0.5)] sm:p-7 lg:grid-cols-12 lg:gap-10 lg:p-10",
        tints[project.tint],
      )}
    >
      <div className="flex min-w-0 flex-col lg:col-span-5">
        <span className="w-fit rounded-full border border-line-strong px-3 py-1 text-[13px] font-medium text-ink-2">
          {project.kind}
        </span>
        <h3
          id={`${project.slug}-title`}
          className="mt-4 font-display text-[clamp(1.85rem,3.6vw,3.25rem)] sm:mt-5 font-bold leading-[0.98] tracking-[-0.035em] text-ink"
        >
          {project.title}
        </h3>
        <p className="mt-3 text-[16px] leading-relaxed text-ink-2 sm:mt-4 sm:text-[17px]">{project.summary}</p>

        <ul className="mt-5 space-y-3 sm:mt-6 sm:space-y-3.5">
          {project.points.map((pt, i) => (
            <li key={i} className="flex gap-3 text-[14.5px] leading-[1.55] text-ink-2 sm:text-[15px]">
              <Doodle name="check" className="mt-1 size-[18px] shrink-0 text-pen" delay={0.15 * i} strokeWidth={2.4} />
              <span>{pt}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-6 sm:pt-7">
          <ul className="flex flex-wrap gap-2" aria-label="Built with">
            {project.stack.map((s) => (
              <li
                key={s.name}
                className="inline-flex items-center gap-1.5 rounded-full bg-paper/70 px-3 py-1.5 text-[13px] font-medium text-ink ring-1 ring-line"
              >
                <BrandIcon slug={s.icon} className="size-3.5" />
                {s.name}
              </li>
            ))}
          </ul>
          {project.links && (
            <div className="mt-5 flex flex-wrap gap-2">
              {project.links.map((l) => (
                <MagneticButton
                  key={l.href}
                  href={l.href}
                  external
                  className="h-10 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-paper transition-colors hover:bg-pen hover:text-on-pen"
                  innerClassName="gap-1.5"
                >
                  {l.label}
                  <ArrowUpRight size={15} weight="bold" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </MagneticButton>
              ))}
            </div>
          )}
        </div>
      </div>

      <SketchToggle className="min-w-0 lg:col-span-7">
        <figure className="h-full">
          <div className="paper-grid relative h-full overflow-x-auto rounded-2xl border border-line bg-paper p-3 sm:p-5 lg:flex lg:items-center">
            <div className="min-w-[540px] lg:min-w-0 lg:w-full">
              <SketchDiagram spec={diagrams[project.diagram]} />
            </div>
          </div>
          <p aria-hidden className="mt-2 flex items-center gap-1.5 pl-1 font-hand text-[19px] leading-none text-ink-3 lg:hidden">
            swipe the sketch
            <Doodle name="arrowRight" className="h-4 w-9 translate-y-0.5" delay={0.4} />
          </p>
          <figcaption className="sr-only">{diagrams[project.diagram].title}</figcaption>
        </figure>
      </SketchToggle>
    </article>
  );
}
