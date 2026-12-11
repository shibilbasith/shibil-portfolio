# shibil.dev portfolio

**▶ Live site:** [shibil-basith.vercel.app](https://shibil-basith.vercel.app)

A single-page portfolio built with Next.js 16 (static export), Tailwind v4, GSAP, Motion and roughjs.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
```

`out/` is plain HTML, CSS and JS. Host it anywhere: S3 + CloudFront, Vercel, Netlify or GitHub Pages.

## Edit the content

Almost everything you'd want to change lives in two files:

| File | What's in it |
| --- | --- |
| `src/content/site.ts` | Profile, hero copy, bento tiles, featured projects, "more builds", experience, stack, nav |
| `src/content/diagrams.ts` | The hand-drawn system sketches on each project card (nodes, edges, labels in a 640 x 440 box) |

The diagrams are drawn with roughjs at build time, so they cost nothing at runtime.

## Before you deploy

1. **Photo**: drop a square-ish `public/me.jpg` and the hero polaroid will use it instead of the "SB" monogram.
2. **Domain**: set `NEXT_PUBLIC_SITE_URL=https://your-domain` when building, so Open Graph images, the sitemap and canonical URLs point at the right place.
3. **Resume**: replace `public/resume/shibil-basith-resume.pdf` when it changes. The phone number is intentionally not shown anywhere on the site.

## What's where

- `src/components/hero`: kinetic name (GSAP SplitText + variable-font hover), draggable sticker board
- `src/components/about`: bento grid (count-up, award stamps, prompt ticker, sticky notes)
- `src/components/work`: stacked project cards with roughjs sketches, filterable "more builds" grid
- `src/components/doodle`: hand-drawn doodles, rough-notation wrapper
- `src/components/providers`: Lenis smooth scroll
- `src/app/globals.css`: design tokens (light + dark), doodle/sketch animation CSS

All motion respects `prefers-reduced-motion`.
