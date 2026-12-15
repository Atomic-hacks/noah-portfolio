"use client";
import { ArrowDown, ArrowUpRight, Atom } from "lucide-react";
import { BRAND, SECTIONS } from "./sections";
import { usePager } from "./SectionPager";

export default function SiteFrame() {
  const { index, goTo } = usePager();
  return (
    <div className="frame">
      <header>
        <button
          data-pager-ignore
          onClick={() => goTo(0)}
          aria-label="Atomic home"
        >
          <Atom size={30} strokeWidth={1.3} />
          <span className="font-display">ATOMIC</span>
        </button>
        <button data-pager-ignore onClick={() => goTo(3)}>
          <i />
          {BRAND.availability} for work <ArrowUpRight size={16} />
        </button>
      </header>
      <footer>
        <span>
          <ArrowDown size={15} />
          {
            [
              "Scroll to explore",
              "Scroll through work",
              "Scroll to contact",
              "Back to start",
            ][index]
          }
        </span>
        <span>
          {SECTIONS[index].label} &nbsp; 0{index + 1} / 0{SECTIONS.length}
        </span>
      </footer>
    </div>
  );
}
