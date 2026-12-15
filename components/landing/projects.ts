/**
 * Project data for the Work slide.
 *
 * Titles, taglines and descriptions are taken from what each screenshot
 * actually shows. `role` and `stack` are assumptions from your stated
 * discipline — confirm them. `year` is deliberately absent rather than
 * invented; add it per project and the expanded view will show it.
 *
 * Dropped from this list: `atomic.jpg` (a stock molecular-model photo, not a
 * project) and `zunatech.jpg` (the About page of the same ZunaTech site).
 * Both are still in /public/projects if you want them back.
 *
 * `image` points at the optimised copies in /projects/opt (1920px JPEG, 1.8MB
 * for all ten). The untouched originals are still in /projects if you need
 * them; they total 19MB, which is too heavy to load as WebGL textures.
 */
export interface Project {
  /** Stable slug, also used as the React key. */
  id: string;
  title: string;
  /** One line, shown under the card in the carousel. */
  tagline: string;
  /** Shown in the expanded view. */
  description: string;
  /** Shown as chips in the expanded view. Assumed — confirm per project. */
  stack: string[];
  /** Your contribution. Assumed from your stated discipline — confirm per project. */
  role: string;
  /** Omit when unknown; the expanded view hides the field rather than inventing one. */
  year?: string;
  /** Optimised screenshot. */
  image: string;
  /** Intrinsic size of `image`, so the plate can match its ratio exactly
   *  rather than cropping it to a fixed box. */
  width: number;
  height: number;
  /** Full-resolution original, kept for reference. */
  original: string;
  alt: string;
  /** Live URL. Omit to hide the link button. */
  href?: string;
}

export const PROJECTS: Project[] = [
  {
    id: "grv",
    title: "GRV",
    tagline: "Fashion retail",
    description:
      "A fashion retail storefront built as an editorial surface — full-bleed campaign imagery behind a centred wordmark, with a live Lagos clock and an embedded player running in the corner. The shop reads like a lookbook before it reads like a catalogue.",
    stack: ["Next.js", "Tailwind CSS", "GSAP"],
    role: "Design & front-end",
    image: "/projects/opt/grv.jpg",
    width: 1920,
    height: 1099,
    original: "/projects/grv.png",
    alt: "GRV fashion storefront: a full-bleed campaign photograph behind a centred wordmark and stacked navigation",
  },
  {
    id: "atom",
    title: "ATOM.",
    tagline: "Fashion brand",
    description:
      "A darker sibling to GRV for a streetwear label: serif wordmark over cinematic imagery, stacked navigation, and the same live-clock and now-playing details that make the site feel inhabited rather than published.",
    stack: ["Next.js", "Tailwind CSS", "GSAP"],
    role: "Design & front-end",
    image: "/projects/opt/atom.jpg",
    width: 1920,
    height: 966,
    original: "/projects/atom.png",
    alt: "ATOM. brand site: a model photographed in a misty forest behind a serif wordmark",
  },
  {
    id: "arch",
    title: "Archademy",
    tagline: "Architecture practice",
    description:
      "A site for an architecture design company, structured around its own photography. Monochrome throughout, with a floating grid of project images drifting over a full-bleed hero and a single line of positioning across the middle.",
    stack: ["Next.js", "Tailwind CSS", "GSAP"],
    role: "Design & front-end",
    image: "/projects/opt/arch.jpg",
    width: 1920,
    height: 1103,
    original: "/projects/arch.png",
    alt: "Archademy architecture site: a modern building photographed from below, overlaid with a grid of smaller project images",
  },
  {
    id: "xena",
    title: "Xena Store",
    tagline: "Commerce — gadgets & gaming",
    description:
      "A storefront for phones, laptops and gaming hardware. Search, categories and trending queries sit directly in the hero so people can start shopping from the first screen, with featured stock and campaign blocks beneath.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    role: "Design & front-end",
    image: "/projects/opt/xena.jpg",
    width: 1920,
    height: 964,
    original: "/projects/xena.png",
    alt: "Xena Store landing page: a gadget storefront with search, categories and a featured product panel",
  },
  {
    id: "chatwazobia",
    title: "Chatwazobia",
    tagline: "Founded — messaging",
    description:
      "A chat application built around Nigerian languages, which I founded and led. It didn't find its market, but it remains the project I learned the most from — scoping a product, building it end to end, and knowing when to call it.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    role: "Design & front-end",
    image: "/projects/opt/chatwazobia.jpg",
    width: 1920,
    height: 1369,
    original: "/projects/chatwazobia.png",
    alt: "Chatwazobia landing page",
  },
  {
    id: "learnyx",
    title: "Learnyx",
    tagline: "School management dashboard",
    description:
      "An administration dashboard for schools: attendance and performance at a glance, class notes, examinations, announcements and events. Dense, information-first interface design where clarity matters more than expression.",
    stack: ["React", "TypeScript", "Tailwind CSS"],
    role: "Design & front-end",
    image: "/projects/opt/learnyx.jpg",
    width: 1920,
    height: 958,
    original: "/projects/learnyx.png",
    alt: "Learnyx teacher dashboard showing student statistics, announcements and upcoming events",
  },
  {
    id: "zuna",
    title: "ZunaTech",
    tagline: "Consultancy & logistics",
    description:
      "A corporate site for ZunaTech Hublinks, covering consultancy, logistics, product sourcing and machinery. Dark throughout, with animated gradient filaments carrying the eye between an otherwise restrained set of sections.",
    stack: ["Next.js", "Tailwind CSS", "GSAP"],
    role: "Design & front-end",
    image: "/projects/opt/zuna.jpg",
    width: 1920,
    height: 1097,
    original: "/projects/zuna.png",
    alt: "ZunaTech landing page: a dark corporate site with animated gradient filaments",
  },
  {
    id: "rem",
    title: "RemoteNext",
    tagline: "Remote jobs platform",
    description:
      "A platform helping people find and prepare for global remote roles. The landing page has one job — explain the offer and move visitors into the jobs list — so the structure stays deliberately linear.",
    stack: ["Next.js", "Tailwind CSS"],
    role: "Design & front-end",
    image: "/projects/opt/rem.jpg",
    width: 1920,
    height: 959,
    original: "/projects/rem.png",
    alt: "RemoteNext landing page: a person working from home behind the headline Welcome to RemoteNext",
  },
];

/** Shape the carousel consumes. Kept here so the carousel stays data-driven. */
export const PROJECT_SLIDES = PROJECTS.map((project) => ({
  src: project.image,
  alt: project.alt,
  title: project.title,
  subtitle: project.tagline,
}));
