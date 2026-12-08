import { brand } from "@/lib/brands";
import { cn } from "@/lib/cn";

/** Simple Icons logo rendered at build time. Monochrome (currentColor) unless `colored`. */
export function BrandIcon({
  slug,
  className,
  colored = false,
  title,
}: {
  slug?: string | null;
  className?: string;
  colored?: boolean;
  title?: string;
}) {
  const b = brand(slug);
  if (!b) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("shrink-0", className)}
      fill={colored ? b.hex : "currentColor"}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={b.path} />
    </svg>
  );
}
