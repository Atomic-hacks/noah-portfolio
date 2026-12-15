"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Observer, SplitText, gsap, useGSAP } from "@/lib/gsap";
import FlexCarousel, { type FlexCarouselRect } from "../ui/FlexCarousel";
import HeroTitle from "./HeroTitle";
import SectionBackground from "./SectionBackground";
import { AboutBody, ContactBody } from "./SectionBody";
import ProjectExpanded from "./ProjectExpanded";
import { PROJECTS, PROJECT_SLIDES } from "./projects";
import { SECTIONS } from "./sections";

interface PagerValue {
  index: number;
  goTo: (index: number) => void;
}

const PagerContext = createContext<PagerValue | null>(null);

export function usePager(): PagerValue {
  const value = useContext(PagerContext);
  if (!value) throw new Error("usePager must be used inside <SectionPager>");
  return value;
}

export default function SectionPager({ children }: { children?: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const outerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const headingRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const bodyRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Set by the GSAP context below; the nav calls through this ref so a slide
  // change never re-runs the effect that owns the Observer.
  const goToRef = useRef<(index: number) => void>(() => {});
  // The carousel's own active card, mirrored out of its onChange. Using its
  // index rather than a step counter keeps the gate correct however the card
  // was reached — wheel, drag, click or its own arrow keys.
  const [projectIndex, setProjectIndex] = useState(0);
  const workPosRef = useRef(0);
  const workStepAtRef = useRef(0);
  // `leaving` keeps the outgoing slide's background alive for the length of the
  // curtain, then drops back to one running shader.
  const [slide, setSlide] = useState({ index: 0, leaving: -1 });
  const carouselStepRef = useRef<((delta: number) => void) | null>(null);
  const [opened, setOpened] = useState<{
    index: number;
    from?: FlexCarouselRect;
  } | null>(null);
  // Mirrored into a ref so the Observer/keyboard closures, which are built
  // once, can see the current value without being rebuilt.
  const openedRef = useRef(false);

  useGSAP(
    () => {
      const sections = sectionRefs.current;
      const outers = outerRefs.current;
      const inners = innerRefs.current;
      const bgs = bgRefs.current;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // Split only the plain headings — slide 0's wordmark runs its own
      // character animation and must not be torn apart underneath it.
      const splits = headingRefs.current.map((heading) =>
        heading
          ? new SplitText(heading, {
              type: "chars,words,lines",
              linesClass: "clip-text",
            })
          : null,
      );

      gsap.set(outers, { yPercent: 100 });
      gsap.set(inners, { yPercent: -100 });
      gsap.set(sections, { autoAlpha: 0 });

      const wrap = gsap.utils.wrap(0, SECTIONS.length);
      let current = -1;
      let animating = false;

      const gotoSection = (target: number, direction: number) => {
        const next = wrap(target);
        if (next === current) return;
        animating = true;

        const fromTop = direction === -1;
        const dFactor = fromTop ? -1 : 1;
        const timeline = gsap.timeline({
          // A curtain is a wipe, and a wipe reads by its edge travelling at
          // a legible, roughly even rate. expo.inOut has a dead zone at both
          // ends — it moved 5% of the distance in the first 37% of the
          // duration, then snapped — which destroyed the sense of a mask and
          // left the outgoing slide sitting still. power2.inOut shapes the
          // ends without ever stalling.
          defaults: { duration: reduced ? 0.01 : 0.95, ease: "power2.inOut" },
          onComplete: () => {
            animating = false;
            setSlide((state) => ({ ...state, leaving: -1 }));
          },
        });

        if (current >= 0) {
          gsap.set(sections[current], { zIndex: 0 });
          timeline
            .to(bgs[current], { yPercent: -15 * dFactor })
            .set(sections[current], { autoAlpha: 0 });
        }

        gsap.set(sections[next], { autoAlpha: 1, zIndex: 1 });

        timeline
          .fromTo(
            [outers[next], inners[next]],
            { yPercent: (i: number) => (i ? -100 * dFactor : 100 * dFactor) },
            { yPercent: 0 },
            0,
          )
          .fromTo(bgs[next], { yPercent: 15 * dFactor }, { yPercent: 0 }, 0);

        const chars = splits[next]?.chars;
        if (chars?.length && !reduced) {
          // Transform only. autoAlpha would write visibility and opacity to
          // every character on every frame; the chars are already clipped by
          // .clip-text, so sliding them out from behind the line reads better
          // and stays on the compositor.
          timeline.fromTo(
            chars,
            { yPercent: 130 * dFactor },
            {
              yPercent: 0,
              duration: 0.95,
              ease: "expo.out",
              force3D: true,
              stagger: { each: 0.018, from: "random" },
              clearProps: "transform",
            },
            0.12,
          );
        }

        const body = bodyRefs.current[next];
        if (body) {
          timeline.fromTo(
            body,
            { autoAlpha: 0, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              duration: reduced ? 0.01 : 0.8,
              ease: "expo.out",
              force3D: true,
            },
            reduced ? 0 : 0.34,
          );
        }

        setSlide({ index: next, leaving: current });
        current = next;
      };

      goToRef.current = (target: number) => {
        if (animating || openedRef.current || target === current) return;
        gotoSection(target, target > current ? 1 : -1);
      };

      // On the work slide a gesture walks the carousel instead of paging, and
      // only leaves once the cards run out in that direction. The carousel
      // loops forever on its own, so the gate intercepts before it can wrap.
      const carouselSlide = SECTIONS.findIndex(
        (section) => section.kind === "work",
      );
      const advance = (direction: number) => {
        if (animating || openedRef.current) return;
        if (current === carouselSlide) {
          const pos = workPosRef.current;
          const more = direction > 0 ? pos < PROJECTS.length - 1 : pos > 0;
          if (more) {
            // One card per gesture: a wheel emits a burst of events.
            const now = performance.now();
            if (now - workStepAtRef.current < 420) return;
            workStepAtRef.current = now;
            carouselStepRef.current?.(direction);
            return;
          }
        }
        gotoSection(current + direction, direction);
      };

      const observer = Observer.create({
        type: "wheel,touch,pointer",
        wheelSpeed: -1,
        onDown: () => advance(-1),
        onUp: () => advance(1),
        tolerance: 10,
        preventDefault: true,
        // preventDefault on pointer events otherwise eats the click before it
        // reaches a button. Buttons and links opt out via the data attribute.
        allowClicks: true,
        lockAxis: true,
        ignoreCheck: (event) => {
          const el = event.target instanceof Element ? event.target : null;
          if (openedRef.current || (event.type !== "wheel" && el?.closest("[data-pager-ignore]")))
            return true;
          const page = el?.closest(".story");
          if (!page || page.scrollHeight <= page.clientHeight + 1) return false;
          if (!(event instanceof WheelEvent)) return true;
          return event.deltaY > 0
            ? page.scrollTop + page.clientHeight < page.scrollHeight - 1
            : page.scrollTop > 1;
        },
      });

      // Observer swallows the wheel, which would otherwise take keyboard
      // paging with it. Restore the keys people expect from a full-page deck.
      const onKeyDown = (event: KeyboardEvent) => {
        if (animating || openedRef.current || event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        // Widgets that bind the same keys (the carousel) own them while focused.
        if (
          (event.target as HTMLElement | null)?.closest?.(
            "[data-keys-local],input,textarea,select",
          )
        )
          return;

        if (event.key === " " && (event.target as Element)?.closest?.("button"))
          return;
        const back = ["ArrowUp", "PageUp"];
        const forward = ["ArrowDown", "PageDown", " ", "Spacebar"];
        if (forward.includes(event.key)) {
          event.preventDefault();
          advance(1);
        } else if (back.includes(event.key)) {
          event.preventDefault();
          advance(-1);
        } else if (event.key === "Home") {
          event.preventDefault();
          goToRef.current(0);
        } else if (event.key === "End") {
          event.preventDefault();
          goToRef.current(SECTIONS.length - 1);
        }
      };
      window.addEventListener("keydown", onKeyDown);

      gotoSection(0, 1);

      return () => {
        observer.kill();
        window.removeEventListener("keydown", onKeyDown);
        splits.forEach((split) => split?.revert());
      };
    },
    { scope: rootRef },
  );

  return (
    <PagerContext.Provider
      value={{ index: slide.index, goTo: (next) => goToRef.current(next) }}
    >
      {/* text-white here, not on body: the shadcn base layer sets body to
          `text-foreground`, which is near-black, and anything that inherits
          rather than setting its own colour (the carousel caption) vanishes. */}
      <div ref={rootRef} className="text-white">
        {SECTIONS.map((section, i) => (
          <section
            key={section.id}
            id={section.id}
            ref={(node) => {
              sectionRefs.current[i] = node;
            }}
            aria-label={section.label}
            aria-hidden={slide.index !== i}
            inert={slide.index !== i || !!opened}
            className="invisible fixed inset-0 h-full w-full"
          >
            <div
              ref={(node) => {
                outerRefs.current[i] = node;
              }}
              className="h-full w-full overflow-hidden"
            >
              <div
                ref={(node) => {
                  innerRefs.current[i] = node;
                }}
                className="h-full w-full overflow-hidden"
              >
                <div
                  ref={(node) => {
                    bgRefs.current[i] = node;
                  }}
                  // bg-black is load-bearing: the section itself is transparent and the
                  // shaders clear to rgba(0,0,0,0), so without an opaque base the
                  // outgoing slide ghosted through the incoming one for the whole
                  // transition and the wipe read as a cross-fade.
                  className="absolute inset-0 flex h-full w-full flex-col items-center justify-center bg-black will-change-transform"
                >
                  <SectionBackground
                    kind={section.background}
                    active={slide.index === i || slide.leaving === i}
                  />
                  {/* Scrim over the shader so type stays legible on every slide. */}
                  <div
                    aria-hidden="true"
                    className={
                      i === 0 ? "hidden" : "absolute inset-0 -z-10 bg-black/55"
                    }
                  />

                  {section.kind === "hero" ? (
                    <HeroTitle />
                  ) : section.kind === "work" ? (
                    <div className="gallery">
                      <h2
                        ref={(node) => {
                          headingRefs.current[i] = node;
                        }}
                        className="px-6 text-center font-display text-[clamp(1rem,2.2vw,1.9rem)] leading-[1.25] tracking-[0.06em] text-white uppercase"
                      >
                        {section.heading}
                      </h2>
                      <div
                        data-carousel
                        className="relative min-h-0 w-full flex-1"
                      >
                        <FlexCarousel
                          items={PROJECT_SLIDES}
                          onApi={(api) => {
                            carouselStepRef.current = api ? api.step : null;
                          }}
                          onChange={(active) => {
                            workPosRef.current = active;
                            setProjectIndex(active);
                          }}
                          onSelect={(index, _item, rect) => {
                            openedRef.current = true;
                            setOpened({ index, from: rect });
                          }}
                          className="text-white"
                          preset="liquid"
                          intro="none"
                          cardHeight={0.82}
                          gap={26}
                          squeeze={0.2}
                          focusOnClick={false}
                          captions={false}
                          fit="natural"
                          radius={0}
                          autoplay={false}
                          interval={4}
                          // Vertical wheel must stay with the pager, or Work
                          // becomes a slide you cannot scroll out of.
                          captureWheel={false}
                        />
                      </div>
                      <div className="gallery-controls">
                        <button
                          data-pager-ignore
                          aria-label="Previous project"
                          onClick={() => carouselStepRef.current?.(-1)}
                        >
                          <ArrowLeft />
                        </button>
                        <div aria-live="polite">
                          <strong>{PROJECTS[projectIndex].title}</strong>
                          <span>
                            {projectIndex + 1} / {PROJECTS.length} &nbsp;{" "}
                            {PROJECTS[projectIndex].tagline}
                          </span>
                        </div>
                        <button
                          data-pager-ignore
                          aria-label="Next project"
                          onClick={() => carouselStepRef.current?.(1)}
                        >
                          <ArrowRight />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="story">
                      {/* Michroma is far wider than a grotesque at the same
                          size, so the display scale is pulled well below what
                          Geist was using here. */}
                      <h2
                        ref={(node) => {
                          headingRefs.current[i] = node;
                        }}
                        className="max-w-4xl text-balance text-center font-display text-[clamp(1.35rem,3.4vw,3.1rem)] leading-[1.3] tracking-[0.02em] text-white uppercase"
                      >
                        {section.heading}
                      </h2>
                      <div
                        ref={(node) => {
                          bodyRefs.current[i] = node;
                        }}
                        className="flex w-full flex-col items-center"
                      >
                        {section.kind === "about" ? (
                          <AboutBody />
                        ) : (
                          <ContactBody />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        ))}
        <div inert={!!opened}>{children}</div>
        {opened && (
          <ProjectExpanded
            project={PROJECTS[opened.index]}
            from={opened.from}
            onClose={() => {
              openedRef.current = false;
              setOpened(null);
              requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>("#work [role=region]")?.focus({preventScroll:true}));
            }}
          />
        )}
      </div>
    </PagerContext.Provider>
  );
}
