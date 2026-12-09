import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/about/About";
import { Work } from "@/components/work/Work";
import { Experience } from "@/components/experience/Experience";
import { Stack } from "@/components/stack/Stack";
import { Contact } from "@/components/contact/Contact";
import { Interlude } from "@/components/interlude/Interlude";

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Work />
      <Experience />
      <Stack />
      <Interlude />
      <Contact />
    </main>
  );
}
