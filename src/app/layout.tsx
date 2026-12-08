import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat, Geist, Geist_Mono } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { profile } from "@/content/site";
import { UIProvider } from "@/components/providers/UIProvider";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Nav } from "@/components/nav/Nav";
import { DoodleMode } from "@/components/doodle/DoodleMode";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
});
const geist = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], display: "swap" });

// Set NEXT_PUBLIC_SITE_URL to your real domain before deploying (used for OG / canonical URLs).
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.name}, ${profile.role}`,
  description: profile.description,
  authors: [{ name: profile.name, url: profile.github }],
  keywords: [
    "Shibil Basith",
    "full-stack engineer",
    "React developer",
    "Next.js",
    "Node.js",
    "AI agents",
    "RAG",
    "MCP server",
    "AWS",
    "Kerala",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    title: `${profile.name}, ${profile.role}`,
    description: profile.description,
    url: "/",
    siteName: profile.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name}, ${profile.role}`,
    description: profile.description,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f1ec" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1013" },
  ],
};

// Runs before first paint: picks the saved theme (or the OS preference) and flags JS as available.
const bootScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t}catch(e){}})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  email: `mailto:${profile.email}`,
  url: siteUrl,
  sameAs: [profile.github, profile.linkedin],
  address: { "@type": "PostalAddress", addressLocality: "Malappuram", addressRegion: "Kerala", addressCountry: "IN" },
  worksFor: { "@type": "Organization", name: "Infinite Open Source Solutions LLP" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Fathima Arts and Science College" },
  knowsAbout: ["React", "Next.js", "Node.js", "TypeScript", "AWS", "RAG", "AI agents", "Model Context Protocol"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${bricolage.variable} ${geist.variable} ${geistMono.variable} ${caveat.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-dvh overflow-x-clip text-ink">
        <a
          href="#about"
          className="fixed left-3 top-3 z-[80] -translate-y-24 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <UIProvider>
          <SmoothScroll />
          <Nav />
          {children}
          <DoodleMode />
        </UIProvider>
      </body>
    </html>
  );
}
