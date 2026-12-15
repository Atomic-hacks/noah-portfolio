"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

/** Longest edge of the generated displacement map, in texels. */
const MAX_MAP_EDGE = 256;

export interface LiquidGlassProps {
  /** Corner radius in px. Pass a large number (999) for a pill. */
  radius?: number;
  /** Peak refraction displacement, in px. */
  strength?: number;
  /** Per-channel displacement spread. 0 disables chromatic dispersion. */
  dispersion?: number;
  /** Backdrop blur in px, applied with the displacement. */
  blur?: number;
  saturation?: number;
  brightness?: number;
  /** Weight of the very tight band at the lip of the shape. */
  rimWeight?: number;
  /** Weight of the broader bend inside the lip. */
  edgeWeight?: number;
  /** Weight of a gentle bulge across the whole face. 0 keeps the centre flat. */
  baseWeight?: number;
  /** Falloff rates, in inverse px. Larger is tighter to the edge. */
  rimFalloff?: number;
  edgeFalloff?: number;
  baseFalloff?: number;
  /** Surface ripple running along the edge. */
  ripple?: number;
  /** Darkness of the glass body itself. */
  fill?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Refracting glass for small UI surfaces.
 *
 * The displacement map is generated from the element's real signed-distance
 * field, so the refraction vectors are actual surface normals at the actual
 * aspect ratio. The usual approach — a fixed gradient image stretched with
 * preserveAspectRatio="none" — produces a flat fringe instead of a lens,
 * because its vectors have nothing to do with the shape being drawn.
 *
 * The three-layer falloff (rim / edge / base), the normal-aligned displacement
 * and the perpendicular ripple are ported from dashersw/liquid-glass-js. That
 * project samples the page with html2canvas and refracts the snapshot in
 * WebGL, which cannot work here: every surface these sit on is an animated
 * WebGL canvas, which html2canvas renders black, and a still snapshot would be
 * stale within a frame. Driving the same maths through backdrop-filter keeps
 * the live animated backdrop and costs no extra WebGL context.
 */
export default function LiquidGlass({
  radius = 999,
  strength = 14,
  dispersion = 0.22,
  blur = 5,
  saturation = 1.35,
  brightness = 1.06,
  rimWeight = 0.55,
  edgeWeight = 0.42,
  baseWeight = 0,
  rimFalloff = 0.5,
  edgeFalloff = 0.11,
  baseFalloff = 0.1,
  ripple = 0.06,
  fill = 0.05,
  className = "",
  style,
}: LiquidGlassProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rawId = useId().replace(/:/g, "");
  const filterId = `lg-${rawId}`;
  const mapId = `lgmap-${rawId}`;
  const [map, setMap] = useState<{ href: string; w: number; h: number } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let frame = 0;

    const build = () => {
      const w = Math.round(host.clientWidth);
      const h = Math.round(host.clientHeight);
      if (w < 4 || h < 4) return;

      // The map is a smooth field that the SVG filter samples and
      // interpolates, so it does not need one texel per CSS pixel. At 1:1 a
      // wide panel meant ~200k pixels x 5 signed-distance evaluations on the
      // main thread, which showed up as an 800ms stall at the exact moment
      // the open animation should have been running. Capping the long edge
      // cuts that by well over an order of magnitude with no visible change.
      const scale = Math.min(1, MAX_MAP_EDGE / Math.max(w, h));
      const mw = Math.max(2, Math.round(w * scale));
      const mh = Math.max(2, Math.round(h * scale));

      const canvas = document.createElement("canvas");
      canvas.width = mw;
      canvas.height = mh;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const image = ctx.createImageData(mw, mh);
      const data = image.data;
      // Geometry is computed in map space; falloffs stay in CSS pixels so the
      // rim keeps the same physical thickness whatever the map resolution.
      const r = Math.min(radius * scale, Math.min(mw, mh) / 2);
      const cx = mw / 2;
      const cy = mh / 2;
      const minSideCss = Math.min(w, h);

      // Signed distance to a rounded box; negative inside. With r = h/2 this
      // is an exact capsule, which is what a pill actually is.
      const sdf = (x: number, y: number) => {
        const qx = Math.abs(x - cx) - (cx - r);
        const qy = Math.abs(y - cy) - (cy - r);
        const ox = Math.max(qx, 0);
        const oy = Math.max(qy, 0);
        return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
      };

      for (let y = 0; y < mh; y++) {
        for (let x = 0; x < mw; x++) {
          const px = x + 0.5;
          const py = y + 0.5;
          const i = (y * mw + x) * 4;
          const signed = sdf(px, py);

          // 0.5 in both channels is "no displacement" for feDisplacementMap.
          if (signed >= 0) {
            data[i] = 128;
            data[i + 1] = 128;
            data[i + 2] = 128;
            data[i + 3] = 255;
            continue;
          }

          // The SDF gradient is the outward surface normal.
          let nx = sdf(px + 1, py) - sdf(px - 1, py);
          let ny = sdf(px, py + 1) - sdf(px, py - 1);
          const len = Math.hypot(nx, ny) || 1;
          nx /= len;
          ny /= len;

          const d = -signed / scale;
          const rim = Math.exp(-d * rimFalloff) * rimWeight;
          const edge = Math.exp(-d * edgeFalloff) * edgeWeight;
          const base = (1 - Math.exp(-d * baseFalloff)) * baseWeight;
          const total = rim + edge + base;

          const wave = Math.sin((d / minSideCss) * 25) * ripple * (rim / (rimWeight || 1));
          const rx = nx * total - ny * wave;
          const ry = ny * total + nx * wave;

          data[i] = Math.max(0, Math.min(255, Math.round(128 + rx * 127)));
          data[i + 1] = Math.max(0, Math.min(255, Math.round(128 + ry * 127)));
          data[i + 2] = 128;
          data[i + 3] = 255;
        }
      }

      ctx.putImageData(image, 0, 0);
      setMap({ href: canvas.toDataURL(), w: mw, h: mh });
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(build);
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(host);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [radius, strength, rimWeight, edgeWeight, baseWeight, rimFalloff, edgeFalloff, baseFalloff, ripple]);

  const scale = strength * 2;
  const backdrop = map
    ? `url(#${filterId}) saturate(${saturation}) brightness(${brightness})`
    : `blur(${blur}px) saturate(${saturation})`;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`.trim()}
      style={{
        borderRadius: radius,
        background: `rgba(10,10,12,${fill})`,
        // isolation:auto is load-bearing. Any ancestor forming a backdrop root
        // — isolate, a filter, opacity < 1 — leaves this sampling an empty
        // backdrop, which looks exactly like "refraction is not working".
        isolation: "auto",
        ...style,
      }}
    >
      {map && (
        <svg aria-hidden="true" className="absolute size-0">
          <defs>
            <filter
              id={filterId}
              x="-20%"
              y="-30%"
              width="140%"
              height="160%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={map.href}
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result={mapId}
              />
              <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
              {/* One pass per channel at slightly different scales: glass
                  disperses wavelengths by different amounts, which is what
                  reads as "real" at an edge. */}
              <feDisplacementMap
                in="soft"
                in2={mapId}
                scale={scale * (1 - dispersion)}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dR"
              />
              <feColorMatrix
                in="dR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="cR"
              />
              <feDisplacementMap
                in="soft"
                in2={mapId}
                scale={scale}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dG"
              />
              <feColorMatrix
                in="dG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="cG"
              />
              <feDisplacementMap
                in="soft"
                in2={mapId}
                scale={scale * (1 + dispersion)}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dB"
              />
              <feColorMatrix
                in="dB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="cB"
              />
              <feBlend in="cR" in2="cG" mode="screen" result="cRG" />
              <feBlend in="cRG" in2="cB" mode="screen" />
            </filter>
          </defs>
        </svg>
      )}

      <div
        className="absolute inset-0"
        style={{
          borderRadius: "inherit",
          WebkitBackdropFilter: backdrop,
          backdropFilter: backdrop,
        }}
      />

      {/* Specular trim: a bright lip along the top, a dimmer one beneath. */}
      <div
        className="absolute inset-0"
        style={{
          borderRadius: "inherit",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(255,255,255,0.08), inset 0 0 0 1px rgba(255,255,255,0.12)",
        }}
      />
    </div>
  );
}
