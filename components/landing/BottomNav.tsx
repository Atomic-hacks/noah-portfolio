"use client";

import LiquidGlass from "../ui/LiquidGlass";
import Magnet from "../ui/Magnet";
import StarBorder from "../ui/StarBorder";
import { SECTIONS } from "./sections";
import { usePager } from "./SectionPager";

export default function BottomNav() {
  const { index, goTo } = usePager();

  return (
    <nav
      aria-label="Primary navigation"
      data-pager-ignore
      className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-4"
    >
      {/* The nav carries the same star border and the same refracting glass as
          the pill buttons. StarBorder's own surface is forced transparent and
          its padding zeroed inline, so the glass is what you actually see. */}
      <StarBorder
        as="div"
        backgroundColor="transparent"
        color="#ffffff"
        duration={5}
        thickness={1}
        radius={30}
        glow={0.45}
        // See GlassPill: `isolate` forms a backdrop root, which blinds the
        // glass inside to the page behind it.
        style={{ padding: 0, isolation: "auto" }}
      >
        <div
          className="relative text-white"
          style={{ width: "min(20rem, calc(100vw - 2rem))", height: 60, borderRadius: 30 }}
        >
          <LiquidGlass radius={30} strength={11} blur={6} fill={0.07} />
          <ul className="relative flex h-full w-full items-center justify-around px-2.5">
            {SECTIONS.map(({ id, label, icon: Icon }, i) => {
              const active = index === i;
              return (
                <li key={id} className="relative">
                  <Magnet padding={30} maxOffset={9} scale={1.08}>
                    {/* A button, not an anchor: there is no scroll position to
                        link to — the pager swaps fixed slides. */}
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={label}
                      aria-current={active ? "true" : undefined}
                      className="group relative grid size-10 place-items-center rounded-full text-white/55 outline-none transition-colors duration-200 hover:text-white focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black/60 data-[active=true]:bg-white/10 data-[active=true]:text-white"
                      data-active={active}
                    >
                      <Icon aria-hidden="true" size={18} strokeWidth={1.7} />
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1 size-0.5 rounded-full bg-white"
                        />
                      )}
                      <span className="pointer-events-none absolute bottom-[calc(100%+0.65rem)] left-1/2 -translate-x-1/2 translate-y-1 rounded-md bg-black/85 px-2 py-1 text-[11px] font-medium tracking-wide text-white opacity-0 shadow-[0_6px_18px_rgba(0,0,0,0.35)] transition-[opacity,transform] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                        {label}
                      </span>
                    </button>
                  </Magnet>
                </li>
              );
            })}
          </ul>
        </div>
      </StarBorder>
    </nav>
  );
}
