"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { ThinkingOrb } from "thinking-orbs";
import { gsap, useGSAP } from "@/lib/gsap";
import LiquidGlass from "../ui/LiquidGlass";
import type { FlexCarouselRect } from "../ui/FlexCarousel";
import type { Project } from "./projects";

interface ProjectExpandedProps {
  project: Project;
  /** Where the card sat when it was clicked; the plate flies out of this box. */
  from?: FlexCarouselRect;
  onClose: () => void;
}

/**
 * Full project view, opened from a carousel card.
 *
 * Layout: the screenshot is a contained plate at the image's own aspect ratio,
 * not a full-bleed band. These are screenshots of whole web pages — cropping
 * one to a viewport-width strip throws away the composition the project is
 * being shown for. The plate sits in a centred column with the site's usual
 * gutters, and the information rides beside it on wide screens, beneath it on
 * narrow ones.
 *
 * Motion: a FLIP done entirely in transforms. The plate is laid out at its
 * final size, measured, then offset and scaled to sit exactly over the card
 * and released. Tweening left/top/width/height instead would re-run layout on
 * every frame, which is what made this feel choppy.
 */
export default function ProjectExpanded({
  project,
  from,
  onClose,
}: ProjectExpandedProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const closingRef = useRef(false);
  const [loaded, setLoaded] = useState(false);

  const close = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    const timeline = timelineRef.current;
    if (!timeline) {
      onClose();
      return;
    }
    timeline.eventCallback("onReverseComplete", onClose);
    // Reversing an expo.out plays it slow-to-fast, so a dismissal that the
    // user has already decided on starts sluggish. Run the reverse harder.
    timeline.timeScale(1.75).reverse();
  };

  useGSAP(
    () => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const plate = plateRef.current?.querySelector("img");
      rootRef.current?.querySelector("button")?.focus({ preventScroll: true });
      if (!plate) return;

      // FLIP: measure the plate where it has landed, then express the card's
      // box as a transform off that. Uniform scale — the card and the plate
      // share the screenshot's ratio, so one factor covers both axes and the
      // image never distorts in flight.
      const last = plate.getBoundingClientRect();
      const first = from;
      const offset = first
        ? {
            x: first.x + first.width / 2 - (last.x + last.width / 2),
            y: first.y + first.height / 2 - (last.y + last.height / 2),
            scale: last.width ? first.width / last.width : 0.9,
          }
        : { x: 0, y: 32, scale: 0.94 };

      const timeline = gsap.timeline({
        defaults: { duration: reduced ? 0.01 : 0.9, ease: "expo.out" },
      });

      timeline
        // Was ease:"none" — a literally linear fade, which reads mechanical.
        // power2.out darkens fast then settles, matching the plate.
        .fromTo(
          scrimRef.current,
          { opacity: 0 },
          { opacity: 1, duration: reduced ? 0.01 : 0.4, ease: "power2.out" },
          0,
        )
        .fromTo(
          plate,
          { x: offset.x, y: offset.y, scale: offset.scale },
          { x: 0, y: 0, scale: 1, force3D: true },
          0,
        )
        .fromTo(
          infoRef.current,
          { opacity: 0, y: 36 },
          { opacity: 1, y: 0, duration: reduced ? 0.01 : 0.8, force3D: true },
          reduced ? 0 : 0.18,
        )
        .fromTo(
          "[data-project-stagger]",
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: reduced ? 0.01 : 0.7,
            stagger: reduced ? 0 : 0.055,
            force3D: true,
            // Clear the inline transform afterwards so nothing is left on its
            // own compositor layer once the entrance is done.
            clearProps: reduced ? "all" : "",
          },
          reduced ? 0 : 0.3,
        );

      timelineRef.current = timeline;

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      };
      window.addEventListener("keydown", onKeyDown, true);

      return () => {
        window.removeEventListener("keydown", onKeyDown, true);
        timeline.kill();
      };
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      onClick={(event) => {
        if (!(event.target as Element).closest("img,button,[data-details]"))
          close();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      // Keeps the pager's Observer off this overlay, so a wheel here never
      // also advances a slide behind it.
      data-pager-ignore
      className="fixed inset-0 z-[60]"
    >
      <div
        ref={scrimRef}
        className="absolute inset-0 bg-black/72 backdrop-blur-[5px]"
        onClick={close}
      />

      <button
        type="button"
        onClick={close}
        aria-label="Close project"
        data-pager-ignore
        className="absolute top-[max(1.1rem,3.5vh)] right-[max(1.1rem,3.5vw)] z-20 grid size-10 cursor-pointer place-items-center rounded-full border border-white/18 bg-white/[0.04] text-white/70 backdrop-blur-md transition-colors duration-200 hover:border-white/45 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
      >
        <X aria-hidden="true" size={16} strokeWidth={1.8} />
      </button>

      <div className="relative h-full w-full overflow-y-auto overscroll-contain px-[max(1.1rem,4vw)] py-[max(3.25rem,6.5vh)]">
        <div className="mx-auto grid h-full w-full max-w-[74rem] grid-rows-[minmax(160px,1fr)_auto] items-stretch gap-6">
          {/* The artifact leads, contained rather than bled: intrinsic
              width/height hold each screenshot's own ratio, so the composition
              the project is being shown for is never cropped. */}
          {/* A plain <img>, deliberately. The Next image component emits a
              sizes + w-descriptor srcset, and the browser then reports a
              density-corrected naturalWidth — which made `width:auto` lay the
              screenshot out at half size. Without a srcset the intrinsic size
              is the file's own, so the shrink-to-fit below resolves correctly
              whichever axis binds, and the rim hugs the image at every size.
              The sources are already pre-optimised to 1920px JPEGs. */}
          <div
            ref={plateRef}
            className="relative grid min-h-0 grid-rows-[minmax(0,1fr)] place-items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.image}
              alt={project.alt}
              width={project.width}
              height={project.height}
              decoding="async"
              onLoad={() => setLoaded(true)}
              className={`h-auto max-h-full w-auto max-w-full rounded-xl object-contain shadow-[0_32px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/12 transition-opacity duration-500 ${
                loaded ? "opacity-100" : "opacity-0"
              }`}
            />
            {!loaded && (
              <span className="absolute inset-0 grid place-items-center">
                {/* The screenshots still decode on a slow connection; this is
                    the only place the orb earns its keep. */}
                <ThinkingOrb
                  state="breathing"
                  size={32}
                  theme="dark"
                  aria-label="Loading screenshot"
                />
              </span>
            )}
          </div>

          <div ref={infoRef} data-details className="relative w-full">
            <div className="relative overflow-hidden rounded-2xl">
              <LiquidGlass radius={16} strength={9} blur={7} fill={0.14} />

              <div className="relative grid gap-x-10 gap-y-5 p-[clamp(1.1rem,2.1vw,1.75rem)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)]">
                <div className="flex flex-col gap-5">
                  <div data-project-stagger>
                    <h2 className="font-display text-[clamp(1.05rem,1.9vw,1.7rem)] leading-tight tracking-[0.02em] text-white uppercase">
                      {project.title}
                    </h2>
                    <p className="mt-2.5 font-mono text-[0.625rem] tracking-[0.3em] text-white/45 uppercase">
                      {project.tagline}
                    </p>
                  </div>

                  <dl
                    data-project-stagger
                    className="flex flex-wrap items-end gap-x-9 gap-y-4"
                  >
                    {/* Year is omitted when unknown rather than shown blank. */}
                    {[
                      { label: "Role", value: project.role },
                      ...(project.year
                        ? [{ label: "Year", value: project.year }]
                        : []),
                    ].map((meta) => (
                      <div key={meta.label}>
                        <dt className="font-mono text-[0.625rem] tracking-[0.3em] text-white/40 uppercase">
                          {meta.label}
                        </dt>
                        <dd className="mt-1.5 text-sm text-white/75">
                          {meta.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="flex flex-col gap-5 md:border-l md:border-white/12 md:pl-10">
                  <p
                    data-project-stagger
                    className="max-w-[68ch] text-pretty text-sm leading-relaxed text-white/70"
                  >
                    {project.description}
                  </p>

                  <ul data-project-stagger className="flex flex-wrap gap-1.5">
                    {project.stack.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-white/14 px-2.5 py-1 font-mono text-[0.5625rem] tracking-[0.16em] text-white/60 uppercase"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>

                  {project.href && (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      data-pager-ignore
                      data-project-stagger
                      className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm text-white/75 transition-colors duration-200 hover:border-white/45 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
                    >
                      Visit site
                      <ArrowUpRight
                        aria-hidden="true"
                        size={14}
                        strokeWidth={1.8}
                      />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
