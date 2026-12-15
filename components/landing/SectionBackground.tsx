"use client";

import Beams from "../ui/Beams";
import ChromeKnot from "./ChromeKnot";
import Silk from "../ui/Silk";
import Threads from "../ui/Threads";
import type { BackgroundKind } from "./sections";

/**
 * One background per slide, all kept monochrome so four different shaders still
 * read as one portfolio.
 *
 * Every slide's background stays mounted — spinning up a WebGL context mid
 * transition would hitch the curtain — but only the incoming and outgoing
 * slides are allowed to run. `hidden` collapses the wrapper to display:none,
 * which makes each component's own IntersectionObserver report off-screen and
 * stop its rAF loop; `paused` is the explicit belt-and-braces for the three
 * that expose it.
 */
export default function SectionBackground({
  kind,
  active,
}: {
  kind: BackgroundKind;
  active: boolean;
}) {
  // Each shader lands at a different natural intensity. Silk reads far hotter
  // than the rest and fights the work images; Beams reads almost black. A
  // wrapper opacity is the one control that behaves the same across all four.
  const level = kind === "silk" ? "opacity-45" : "opacity-100";

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 -z-10 ${level} ${active ? "" : "hidden"}`}
    >
      {kind === "chrome" && <ChromeKnot />}
      {kind === "silk" && (
        <Silk
          color="#3d4046"
          sheenColor="#d6dae0"
          speed={0.35}
          scale={1.5}
          noiseIntensity={0.7}
          rotation={0.15}
          sheen={0.35}
          depth={0.6}
          glow={0.12}
          mouseInteraction
          intro
          fade={0.55}
          lightMode={false}
          paused={!active}
          dpr={1}
        />
      )}
      {kind === "beams" && (
        <Beams
          color="#eef1f5"
          beamWidth={3.4}
          rotation={28}
          speed={0.6}
          waveLength={1.4}
          depth={1}
          sharpness={0.45}
          fillLight={0.6}
          glow={1.3}
          brightness={1.1}
          grain={0.03}
          mouseInteraction
          intro
          fade={0.6}
          opacity={1}
          lightMode={false}
          paused={!active}
          dpr={1}
        />
      )}
      {kind === "threads" && (
        <Threads
          color="#ffffff"
          amplitude={1.1}
          distance={0.25}
          lineCount={22}
          thickness={0.9}
          softness={0.6}
          speed={0.45}
          brightness={0.9}
          fade={0.5}
          opacity={0.95}
          enableMouseInteraction
          paused={!active}
        />
      )}
    </div>
  );
}
