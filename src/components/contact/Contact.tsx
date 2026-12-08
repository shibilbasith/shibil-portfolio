import { ArrowDown, ArrowUpRight, Check, DownloadSimple, GithubLogo, LinkedinLogo } from "@phosphor-icons/react/dist/ssr";
import { profile } from "@/content/site";
import { Doodle } from "@/components/doodle/Doodle";
import { LiquidGlassLink } from "@/components/ui/LiquidGlassLink";
import { Reveal } from "@/components/ui/Reveal";
import { BackToTop } from "./BackToTop";
import { BouncyText } from "./BouncyText";
import { CopyEmail } from "./CopyEmail";

const socials = [
  { label: "GitHub", href: profile.github, icon: GithubLogo },
  { label: "LinkedIn", href: profile.linkedin, icon: LinkedinLogo },
];

const resumeFile = profile.resume.split("/").pop();

export function Contact() {
  return (
    <>
      <section id="contact" aria-label="Contact" className="relative mx-auto max-w-[1400px] overflow-x-clip px-5 pb-20 pt-20 md:px-10 md:pb-28 md:pt-32">
        <div aria-hidden="true" className="pointer-events-none absolute right-[2%] top-16 hidden h-[160px] w-[540px] text-pen lg:block">
          <svg viewBox="0 0 540 160" className="absolute inset-0 h-full w-full" fill="none">
            <path
              d="M10 120 C 60 20, 180 10, 230 70 S 330 150, 380 60 S 470 -10, 520 40"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeDasharray="2 9"
              strokeLinecap="round"
              opacity="0.45"
            />
          </svg>
          <span className="plane-path absolute left-0 top-0 block size-11">
            <Doodle name="plane" immediate className="size-11 rotate-[50deg]" strokeWidth={2} />
          </span>
        </div>

        <BouncyText
          lines={["Got an idea?", "Let's build it."]}
          className="text-[clamp(3.4rem,11vw,9.5rem)] leading-[0.92] tracking-[-0.045em] text-ink"
        />

        <Reveal delay={0.25}>
          <p className="mt-8 max-w-[44ch] text-[19px] leading-relaxed text-ink-2 md:mt-10 md:text-[21px]">
            Have a project, a role or a question about something on this page? My inbox is open.
          </p>
        </Reveal>

        <Reveal delay={0.35}>
          <div className="mt-10 md:mt-12">
            <CopyEmail email={profile.email} />
          </div>
        </Reveal>

        <Reveal delay={0.45}>
          <ul className="mt-10 flex flex-wrap gap-2">
            {socials.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-card px-5 text-[15px] font-medium text-ink ring-1 ring-line transition-colors hover:bg-ink hover:text-paper active:scale-[0.98]"
                >
                  <Icon size={19} weight="bold" />
                  {label}
                  <ArrowUpRight size={14} weight="bold" className="opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </a>
              </li>
            ))}
            <li>
              <LiquidGlassLink
                href={profile.resume}
                download={resumeFile}
                accessibleName="Download resume (PDF)"
                label="Resume"
                busyLabel="Saving PDF"
                doneLabel="Downloaded"
                doneAnnouncement="Resume downloaded"
                icon={<DownloadSimple size={19} weight="bold" />}
                busyIcon={<ArrowDown size={16} weight="bold" />}
                doneIcon={<Check size={17} weight="bold" />}
              />
            </li>
          </ul>
        </Reveal>
      </section>

      <footer className="mx-auto max-w-[1400px] px-5 pb-10 md:px-10">
        <div className="flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
          <p className="flex items-center gap-2 text-[14px] text-ink-3">
            <span>&copy; {new Date().getFullYear()} {profile.name}. Designed and built by hand, with Next.js, GSAP, Motion and roughjs.</span>
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-hand text-[22px] text-pen">
              thanks for scrolling
              <Doodle name="heart" className="size-6" delay={0.2} />
            </span>
            <BackToTop />
          </div>
        </div>
      </footer>
    </>
  );
}
