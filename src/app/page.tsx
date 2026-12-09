import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/about/About";
import { Work } from "@/components/work/Work";
import { Experience } from "@/components/experience/Experience";
import { Stack } from "@/components/stack/Stack";
import { Contact } from "@/components/contact/Contact";

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Work />
      <Experience />
      <Stack />
      <Contact />
    </main>
  );
}
