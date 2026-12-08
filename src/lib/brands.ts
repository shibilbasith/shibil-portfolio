import * as icons from "simple-icons";

export type Brand = { title: string; path: string; hex: string };

/**
 * Look up a Simple Icons logo by slug at build time.
 * Server-only: importing this from a client component would pull every icon into the bundle.
 */
export function brand(slug?: string | null): Brand | null {
  if (!slug) return null;
  const key = `si${slug.charAt(0).toUpperCase()}${slug.slice(1)}` as keyof typeof icons;
  const icon = icons[key] as { title: string; path: string; hex: string } | undefined;
  return icon ? { title: icon.title, path: icon.path, hex: `#${icon.hex}` } : null;
}
