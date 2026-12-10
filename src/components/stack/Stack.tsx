import { marqueeLogos, stackGroups } from "@/content/site";
import { brand, usableHex } from "@/lib/brands";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Doodle } from "@/components/doodle/Doodle";
import { Reveal } from "@/components/ui/Reveal";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { LogoMarquee, type MarqueeLogo } from "./LogoMarquee";

const titleFix: Record<string, string> = { reactquery: "TanStack Query", modelcontextprotocol: "MCP", nodedotjs: "Node.js" };

export function Stack() {
  const logos: MarqueeLogo[] = marqueeLogos.flatMap((slug) => {
    const b = brand(slug);
    return b ? [{ slug, title: titleFix[slug] ?? b.title, path: b.path, hex: usableHex(b.hex) }] : [];
  });

  return (
    <section id="stack" aria-labelledby="stack-title" className="py-16 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div id="stack-title" className="flex flex-wrap items-end gap-x-5">
          <RevealHeading
            segments={["Tools I reach for"]}
            className="font-display text-[clamp(3rem,8vw,6.25rem)] font-bold leading-[0.95] tracking-[-0.04em] text-ink"
          />
          <Doodle name="bolt" className="mb-3 h-14 w-10 text-pen max-sm:hidden md:mb-5" delay={0.7} />
        </div>
      </div>

      <div className="mt-8 md:mt-16">
        <LogoMarquee logos={logos} />
      </div>

      <div className="mx-auto mt-10 grid max-w-[1400px] gap-x-10 gap-y-9 px-5 md:mt-20 md:gap-y-12 md:grid-cols-2 md:px-10">
        {stackGroups.map((g, gi) => (
          <Reveal key={g.title} delay={(gi % 2) * 0.08} amount={0.4} className={g.featured ? "md:col-span-2" : undefined}>
            <div
              className={
                g.featured
                  ? "rounded-[28px] bg-[color-mix(in_oklab,var(--pen)_8%,var(--card))] p-5 ring-1 ring-line sm:p-6 md:p-8"
                  : ""
              }
            >
              <h3 className="flex items-baseline gap-2 font-hand text-[27px] leading-none text-pen sm:text-[30px] md:text-[34px]">
                {g.title}
                <span className="font-mono text-[12px] text-ink-3">{g.items.length}</span>
              </h3>
              <ul className="mt-4 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2">
                {g.items.map((it) => (
                  <li
                    key={it.name}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-card px-3 py-1.5 text-[13px] font-medium sm:gap-2 sm:px-3.5 sm:py-2 sm:text-[14.5px] text-ink transition-transform duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:-rotate-2"
                  >
                    <BrandIcon slug={it.icon} className="size-3.5 sm:size-4" />
                    {it.name}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
