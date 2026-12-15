"use client";

import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import GlassPill from "../ui/GlassPill";
import { usePager } from "./SectionPager";

export default function HeroTitle() {
  const root = useRef<HTMLDivElement>(null);
  const { goTo } = usePager();
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("h1 span", {
          yPercent: 110,
          duration: 0.95,
          stagger: 0.045,
          ease: "power3.out",
          delay: 0.42,
        });
      });
      return () => media.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className="cover">
      <h1 aria-label="Atomic" className="font-display">
        {Array.from("ATOMIC", (letter) => (
          <span key={letter} aria-hidden>
            {letter}
          </span>
        ))}
      </h1>
      <div className="cover-foot">
        <p>
          Noah, creative developer
          <br />
          <span>Based in Lagos, Nigeria</span>
        </p>
        <GlassPill onClick={() => goTo(1)}>
          Explore work <ArrowDown size={16} />
        </GlassPill>
      </div>
    </div>
  );
}
