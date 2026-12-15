"use client";

import { useId, useMemo, type CSSProperties, type ReactNode } from "react";

export interface GlassSurfaceProps {
  children?: ReactNode;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  borderWidth?: number;
  brightness?: number;
  opacity?: number;
  blur?: number;
  displace?: number;
  backgroundOpacity?: number;
  saturation?: number;
  distortionScale?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  refraction?: boolean;
  renderer?: "auto" | "svg" | "webgl";
  className?: string;
  style?: CSSProperties;
}

export default function GlassSurface({
  children,
  width = 320,
  height = 76,
  borderRadius = 38,
  borderWidth = 0.07,
  brightness = 50,
  opacity = 0.93,
  blur = 11,
  displace = 0.5,
  backgroundOpacity = 0.1,
  saturation = 1,
  distortionScale = -180,
  redOffset = 0,
  greenOffset = 10,
  blueOffset = 20,
  refraction = true,
  className = "",
  style,
}: GlassSurfaceProps) {
  const id = useId().replace(/:/g, "");
  const filterId = `glass-refraction-${id}`;
  const mapId = `glass-map-${id}`;
  const rimAlpha = Math.min(0.42, Math.max(0.12, borderWidth * 4));
  const fillAlpha = Math.min(0.2, Math.max(0.025, backgroundOpacity));
  const highlightAlpha = Math.min(0.5, Math.max(0.16, opacity * 0.38));
  const displacementMap = useMemo(() => {
    const map = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="100" viewBox="0 0 400 100">
      <defs>
        <linearGradient id="x" x1="1" x2="0"><stop stop-color="#000"/><stop offset=".16" stop-color="#f00"/><stop offset=".5" stop-color="#808080"/><stop offset=".84" stop-color="#00f"/><stop offset="1" stop-color="#000"/></linearGradient>
        <linearGradient id="y" y1="0" y2="1"><stop stop-color="#000"/><stop offset=".24" stop-color="#0f0"/><stop offset=".5" stop-color="#808080"/><stop offset=".76" stop-color="#f0f"/><stop offset="1" stop-color="#000"/></linearGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="${Math.max(1, blur * 0.32)}"/></filter>
      </defs>
      <rect width="400" height="100" fill="#808080"/>
      <rect x="2" y="2" width="396" height="96" rx="48" fill="url(#x)"/>
      <rect x="2" y="2" width="396" height="96" rx="48" fill="url(#y)" style="mix-blend-mode:screen" opacity=".72"/>
      <rect x="18" y="16" width="364" height="68" rx="34" fill="#808080" filter="url(#soft)"/>
    </svg>`;

    return `data:image/svg+xml,${encodeURIComponent(map)}`;
  }, [blur]);

  return (
    <div
      className={`relative isolate flex items-center justify-center overflow-hidden ${className}`}
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        borderRadius,
        background: `rgba(8, 8, 10, ${fillAlpha})`,
        WebkitBackdropFilter: `blur(${Math.max(2, blur * 0.36)}px) saturate(${saturation * 1.28}) brightness(${1 + brightness / 650})`,
        backdropFilter: `blur(${Math.max(2, blur * 0.36)}px) saturate(${saturation * 1.28}) brightness(${1 + brightness / 650})`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,${highlightAlpha}), inset 0 -1px 0 rgba(255,255,255,0.06), 0 16px 44px rgba(0,0,0,0.38)`,
        ...style,
      }}
    >
      <svg aria-hidden="true" className="pointer-events-none absolute size-0">
        <defs>
          <filter id={filterId} x="-20%" y="-30%" width="140%" height="160%" colorInterpolationFilters="sRGB">
            <feImage href={displacementMap} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result={mapId} />
            <feDisplacementMap
              in="SourceGraphic"
              in2={mapId}
              scale={distortionScale + redOffset}
              xChannelSelector="R"
              yChannelSelector="G"
              result="red"
            />
            <feColorMatrix in="red" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feDisplacementMap
              in="SourceGraphic"
              in2={mapId}
              scale={distortionScale + greenOffset}
              xChannelSelector="R"
              yChannelSelector="G"
              result="green"
            />
            <feColorMatrix in="green" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feDisplacementMap
              in="SourceGraphic"
              in2={mapId}
              scale={distortionScale + blueOffset}
              xChannelSelector="R"
              yChannelSelector="G"
              result="blue"
            />
            <feColorMatrix in="blue" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" />
            <feGaussianBlur stdDeviation={displace} />
          </filter>
        </defs>
      </svg>
      {refraction && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            WebkitBackdropFilter: `url(#${filterId}) saturate(${saturation})`,
            backdropFilter: `url(#${filterId}) saturate(${saturation})`,
          }}
        />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          border: `1px solid rgba(255,255,255,${rimAlpha})`,
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.22), transparent 24%, transparent 68%, rgba(255,255,255,0.07))",
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[12%] top-0 h-px bg-white/65 blur-[0.4px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-[18%] left-0 w-px bg-cyan-100/30 blur-[0.4px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-[20%] right-0 w-px bg-rose-100/25 blur-[0.4px]"
      />
      <div className="relative z-10 flex h-full w-full items-center justify-center">{children}</div>
    </div>
  );
}
