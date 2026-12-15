"use client";

import type { ReactNode } from "react";
import LiquidGlass from "./LiquidGlass";
import StarBorder from "./StarBorder";

interface GlassPillProps {
  children: ReactNode;
  onClick?: () => void;
  "aria-label"?: string;
  className?: string;
}

/**
 * The project's pill button: StarBorder supplies the travelling light and the
 * ring, LiquidGlass supplies the refracting surface.
 *
 * StarBorder paints its own opaque surface, so it is forced transparent and
 * the glass is laid in behind the label. Its padding is zeroed inline, because
 * inline style beats Tailwind's utility order where a `px-0` class cannot be
 * relied on to.
 */
export default function GlassPill({
  children,
  onClick,
  "aria-label": ariaLabel,
  className = "",
}: GlassPillProps) {
  return (
    <StarBorder
      as="button"
      onClick={onClick}
      aria-label={ariaLabel}
      data-pager-ignore
      backgroundColor="transparent"
      color="#ffffff"
      duration={4}
      thickness={1}
      radius={999}
      glow={0.5}
      // isolation:auto is load-bearing: `isolate` forms a backdrop root, and a
      // backdrop root is exactly what blinds backdrop-filter to the page.
      style={{ padding: 0, isolation: "auto" }}
      className={`cursor-pointer ${className}`.trim()}
    >
      <span className="pointer-events-none absolute inset-0 -z-10">
        <LiquidGlass radius={999} strength={13} blur={4} className="rounded-full" />
      </span>
      <span className="relative flex items-center gap-2 px-5 py-2.5 text-sm font-medium">
        {children}
      </span>
    </StarBorder>
  );
}
