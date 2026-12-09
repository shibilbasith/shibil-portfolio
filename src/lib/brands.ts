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

/** Very dark or very light brand colours vanish on one of the themes, so callers fall back to ink. */
export function usableHex(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.22 || lum > 0.88 ? null : hex;
}
