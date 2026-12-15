"use client";

import ContactForm from "./ContactForm";
import Timeline from "./Timeline";
import { ABOUT } from "./sections";

const LABEL =
  "font-mono text-[0.625rem] tracking-[0.3em] text-white/65 uppercase sm:text-[0.6875rem]";

export function AboutBody() {
  return (
    <div className="mt-9 flex w-full max-w-full flex-col gap-9 text-left sm:mt-7">
      <div className="grid gap-x-12 gap-y-7 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <p className="max-w-[68ch] text-pretty text-base leading-snug text-white/90 sm:text-xl">
            {ABOUT.bio}
          </p>
          <p className="max-w-[60ch] text-pretty text-sm leading-relaxed text-white/70">
            {ABOUT.focus}
          </p>
        </div>

        <div className="flex flex-col gap-4 md:border-l md:border-white/12 md:pl-12">
          <p className={LABEL}>Stack</p>
          <ul className="flex flex-wrap gap-1.5">
            {ABOUT.stack.map((item) => (
              <li
                key={item}
                className="rounded-full border border-white/14 px-2.5 py-1 font-mono text-[0.68rem] tracking-[0.16em] text-white/60 uppercase"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Timeline />
    </div>
  );
}

export function ContactBody() {
  return (
    <div className="mt-9 w-full max-w-full sm:mt-7">
      <ContactForm />
    </div>
  );
}
