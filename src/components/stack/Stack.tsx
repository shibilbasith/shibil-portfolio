import { marqueeLogos, stackGroups } from "@/content/site";
import { brand } from "@/lib/brands";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Doodle } from "@/components/doodle/Doodle";
import { Reveal } from "@/components/ui/Reveal";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { LogoMarquee, type MarqueeLogo } from "./LogoMarquee";

/** Very dark brand colours vanish in dark mode, so those logos keep the ink colour on hover. */
function usableHex(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.22 || lum > 0.88 ? null : hex;
}

const titleFix: Record<string, string> = { reactquery: "TanStack Query", modelcontextprotocol: "MCP", nodedotjs: "Node.js" };

export function Stack() {
  const logos: MarqueeLogo[] = marqueeLogos.flatMap((slug) => {
    const b = brand(slug);
    return b ? [{ slug, title: titleFix[slug] ?? b.title, path: b.path, hex: usableHex(b.hex) }] : [];
  });

  return (
    <section id="stack" aria-labelledby="stack-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div id="stack-title" className="flex flex-wrap items-end gap-x-5">
          <RevealHeading
            segments={["Tools I reach for"]}
            className="font-display text-[clamp(3rem,8vw,6.25rem)] font-bold leading-[0.95] tracking-[-0.04em] text-ink"
          />
          <Doodle name="bolt" className="mb-3 h-14 w-10 text-pen md:mb-5" delay={0.7} />
        </div>
      </div>

      <div className="mt-12 md:mt-16">
        <LogoMarquee logos={logos} />
      </div>

      <div className="mx-auto mt-14 grid max-w-[1400px] gap-x-10 gap-y-12 px-5 md:mt-20 md:grid-cols-2 md:px-10">
        {stackGroups.map((g, gi) => (
          <Reveal key={g.title} delay={(gi % 2) * 0.08} amount={0.4} className={g.featured ? "md:col-span-2" : undefined}>
            <div
              className={
                g.featured
                  ? "rounded-[28px] bg-[color-mix(in_oklab,var(--pen)_8%,var(--card))] p-6 ring-1 ring-line md:p-8"
                  : ""
              }
            >
              <h3 className="flex items-baseline gap-2 font-hand text-[30px] leading-none text-pen md:text-[34px]">
                {g.title}
                <span className="font-mono text-[12px] text-ink-3">{g.items.length}</span>
              </h3>
              <ul className="mt-5 flex flex-wrap gap-2">
                {g.items.map((it) => (
                  <li
                    key={it.name}
                    className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-card px-3.5 py-2 text-[14.5px] font-medium text-ink transition-transform duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:-rotate-2"
                  >
                    <BrandIcon slug={it.icon} className="size-4" />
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
