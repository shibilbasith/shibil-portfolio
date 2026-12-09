import { interlude } from "@/content/site";
import { Doodle } from "@/components/doodle/Doodle";
import { GlassWord } from "@/components/ui/GlassWord";

/** A breather between the stack and the contact pitch: one word under a rolling glass drop. */
export function Interlude() {
  return (
    <section aria-label="Interlude" className="overflow-x-clip py-16 md:py-24">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="flex items-end justify-between gap-6 font-mono text-[11.5px] uppercase leading-snug tracking-[0.12em] text-ink-3">
          <p className="max-w-[16ch]">{interlude.captions[0]}</p>
          <p className="flex items-center gap-1 font-hand text-[24px] normal-case leading-none tracking-normal text-pen">
            {interlude.note}
            <Doodle name="arrowDown" className="h-9 w-6 translate-y-2" delay={0.4} />
          </p>
        </div>

        <GlassWord word={interlude.word} className="mt-6 md:mt-10" />

        <div className="mt-2 flex justify-end font-mono text-[11.5px] uppercase leading-snug tracking-[0.12em] text-ink-3">
          <p className="max-w-[16ch] text-right">{interlude.captions[1]}</p>
        </div>
      </div>
    </section>
  );
}
