"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import DecryptedText from "../ui/DecryptedText";
import LiquidGlass from "../ui/LiquidGlass";
import { TIMELINE } from "./sections";

const LABEL = "font-mono text-[0.625rem] tracking-[0.3em] uppercase sm:text-[0.6875rem]";

/**
 * Horizontal milestone rail for the About slide.
 *
 * Echoes the Work carousel's horizontal language so the two inner slides read
 * as one system, and the milestone title decrypts in using the same component
 * as the ATOMIC wordmark — the detail panel is the only place on the site
 * where that animation appears twice, which is what ties it to the hero.
 *
 * `data-pager-ignore` keeps the section Observer off it so a click here never
 * also pages; `data-keys-local` hands it the arrow keys while it holds focus.
 */
export default function Timeline() {
  const rootRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const initial = Math.max(0, TIMELINE.findIndex((m) => m.current));
  const [active, setActive] = useState(initial);
  const milestone = TIMELINE[active];

  // Animate the detail swap and the rail fill. Keyed on `active` so it runs on
  // every change, including the first paint.
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        detailRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.5, ease: "expo.out", force3D: true },
      );
      gsap.to(fillRef.current, {
        scaleX: TIMELINE.length > 1 ? active / (TIMELINE.length - 1) : 1,
        duration: 0.6,
        ease: "power3.out",
      });
    },
    { scope: rootRef, dependencies: [active] },
  );

  const move = (delta: number) =>
    setActive((i) => Math.min(TIMELINE.length - 1, Math.max(0, i + delta)));

  return (
    <div
      ref={rootRef}
      data-pager-ignore
      data-keys-local
      className="w-full"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          event.preventDefault();
          move(1);
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          event.preventDefault();
          move(-1);
        }
      }}
    >
      {/* The rail */}
      <div className="relative" role="tablist" aria-label="Career timeline">
        {/* Track sits behind the nodes, inset to the first and last node centres. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[7px] right-0 left-0 h-px bg-white/14"
          style={{ left: `${50 / TIMELINE.length}%`, right: `${50 / TIMELINE.length}%` }}
        />
        <span
          ref={fillRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-[7px] h-px origin-left bg-white/55"
          style={{
            left: `${50 / TIMELINE.length}%`,
            right: `${50 / TIMELINE.length}%`,
            transform: "scaleX(0)",
          }}
        />

        <ol className="relative flex">
          {TIMELINE.map((item, i) => {
            const selected = i === active;
            return (
              <li key={item.year + item.title} className="flex min-w-0 flex-1 justify-center">
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`${item.year}, ${item.title}`}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group flex cursor-pointer flex-col items-center gap-3 rounded-sm px-1 pt-0 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  <span
                    aria-hidden="true"
                    className={`relative grid size-[15px] place-items-center rounded-full border transition-colors duration-300 ${
                      selected
                        ? "border-white/80 bg-white"
                        : "border-white/30 bg-black/60 group-hover:border-white/60"
                    }`}
                  >
                    {item.current && (
                      <span className="absolute inset-0 animate-ping rounded-full bg-white/40" />
                    )}
                  </span>
                  <span
                    className={`${LABEL} tabular-nums transition-colors duration-300 ${
                      selected ? "text-white" : "text-white/40 group-hover:text-white/70"
                    }`}
                  >
                    {item.year}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Detail. min-height holds the layout steady as entries of different
          lengths swap through, so the rail above never shifts. */}
      <div className="relative mt-7 overflow-hidden rounded-2xl">
        <LiquidGlass radius={16} strength={9} blur={7} fill={0.13} />
        <div
          ref={detailRef}
          role="tabpanel"
          className="relative flex min-h-[8.5rem] flex-col gap-2.5 p-[clamp(1rem,1.9vw,1.6rem)] sm:min-h-[7.5rem]"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
            <h3 className="font-display text-[clamp(0.95rem,1.5vw,1.3rem)] leading-tight tracking-[0.02em] text-white uppercase">
              <DecryptedText
                key={active}
                text={milestone.title}
                // Fast: the rail selects on hover, so a slow decrypt would leave
                // titles permanently scrambled while moving across it.
                speed={16}
                sequential
                revealDirection="start"
                encryptedClassName="text-white/30"
              />
            </h3>
            <span className={`${LABEL} text-white/45`}>{milestone.org}</span>
          </div>
          <p className="max-w-[62ch] text-pretty text-sm leading-relaxed text-white/65">
            {milestone.body}
          </p>
        </div>
      </div>
    </div>
  );
}
