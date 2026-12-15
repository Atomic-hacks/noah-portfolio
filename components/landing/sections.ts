import { Home, Layers3, Send, UserRound, type LucideIcon } from "lucide-react";

export type BackgroundKind = "chrome" | "silk" | "beams" | "threads";
export type SectionKind = "hero" | "work" | "about" | "contact";

export interface SectionDef {
  id: string;
  label: string;
  icon: LucideIcon;
  kind: SectionKind;
  background: BackgroundKind;
  heading?: string;
}

export const ABOUT = {
  bio: "I build websites that respond to the way you move. For five years I’ve been working between design and front-end development, from the first motion study to the code that runs on your phone.",
  focus: "Based in Lagos, working with Solnx Labs. Available for select collaborations.",
  /** Primary stack, ordered by how much of my time each actually takes. */
  stack: ["Next.js", "GSAP", "Three.js", "Tailwind CSS", "TypeScript"],
  disciplines: [
    "Interactive front-end",
    "Motion & animation",
    "WebGL / 3D",
    "Design systems",
    "Interface design",
  ],
};

/**
 * Interactive timeline on the About slide.
 *
 * ⚠️ THE YEARS ARE ESTIMATES. I placed them in a plausible order from what you
 * told me (two degrees, founding Chatwazobia, now Solnx Labs, ~5 years in) but
 * you never gave me actual dates — correct every `year` below before shipping.
 */
export interface Milestone {
  year: string;
  title: string;
  org: string;
  body: string;
  /** Marks the entry shown first, and tinted as "now". */
  current?: boolean;
}

export const TIMELINE: Milestone[] = [
  {
    year: "2019",
    title: "OND, Software Engineering",
    org: "Education",
    body: "Where the fundamentals landed — and where I first worked out that I wanted to build the part people actually touch.",
  },
  {
    year: "2021",
    title: "Started practising",
    org: "Front-end",
    body: "Began taking real front-end work. Interfaces first, then the motion and 3D that made them feel like something.",
  },
  {
    year: "2023",
    title: "Founded Chatwazobia",
    org: "Founder",
    body: "A chat application built around Nigerian languages. It didn't take off — but founding it taught me more about product, scope and shipping than any brief has since.",
  },
  {
    year: "2024",
    title: "BSc, Computer Science",
    org: "Education",
    body: "The second degree, finished alongside client work. The theory caught up with what I'd been doing by feel.",
  },
  {
    year: "2025",
    title: "Solnx Labs",
    org: "Current",
    body: "Building with the Solnx Labs team, on interactive front-end and the systems underneath it.",
    current: true,
  },
];

export const CONTACT = {
  /** PLACEHOLDER — your real address. Used for the mailto fallback and shown on the slide. */
  email: "hello@example.com",
  note: "What should people feel when they land on your site?",
  /** Drives the live clock on the Contact slide. */
  location: { city: "Lagos", country: "Nigeria", timeZone: "Africa/Lagos" },
  /** PLACEHOLDER — real handles. Delete any you don't use. */
  links: [
    { label: "GitHub", href: "https://github.com" },
    { label: "LinkedIn", href: "https://linkedin.com" },
    { label: "X", href: "https://x.com" },
  ],
};

export const BRAND = {
  wordmark: "Noah — Portfolio",
  availability: "Available",
};

/**
 * Single source of truth for the pager: slide order, nav order, anchor ids and
 * each slide's background all read from here, so adding a section is one entry.
 */
export const SECTIONS: SectionDef[] = [
  { id: "home", label: "Home", icon: Home, kind: "hero", background: "chrome" },
  {
    id: "work",
    label: "Work",
    icon: Layers3,
    kind: "work",
    background: "silk",
    heading: "Selected work",
  },
  {
    id: "about",
    label: "About",
    icon: UserRound,
    kind: "about",
    background: "beams",
    heading: "I’m Noah",
  },
  {
    id: "contact",
    label: "Contact",
    icon: Send,
    kind: "contact",
    background: "threads",
    heading: "Get in touch",
  },
];
