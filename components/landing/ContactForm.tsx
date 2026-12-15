"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import LiquidGlass from "../ui/LiquidGlass";
import { CONTACT } from "./sections";

type Status = "idle" | "sending" | "sent" | "error";

const LABEL =
  "font-mono text-[0.625rem] tracking-[0.3em] text-white/70 uppercase";
const FIELD =
  "w-full rounded-lg border border-white/14 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-white/50 outline-none transition-colors duration-200 focus:border-white/45 focus:bg-white/[0.06]";

/** Live clock for the configured location, so the slide reads as a person who is actually around. */
function LocalTime() {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const tick = () =>
      setNow(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: CONTACT.location.timeZone,
        }).format(new Date()),
      );
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);

  // Rendered only after mount: the server and the visitor are in different
  // timezones, so printing a time during SSR guarantees a hydration mismatch.
  if (!now) return null;

  return (
    <span className={`${LABEL} flex items-center gap-2 text-white/50`}>
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300/70" />
        <span className="relative inline-flex size-1.5 rounded-full bg-emerald-300" />
      </span>
      {CONTACT.location.city} — {now} local
    </span>
  );
}

export default function ContactForm() {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [scope, setScope] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  useGSAP(
    () => {
      if (
        status !== "sent" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", force3D: true },
      );
    },
    { scope: rootRef, dependencies: [status] },
  );

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    setError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message:
            scope && String(data.get("message")).trim()
              ? scope + "\n\n" + data.get("message")
              : data.get("message"),
          company: data.get("company"),
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body.error ?? "Couldn't send that. Try again shortly.");
        setStatus("error");
        return;
      }
      setStatus("sent");
    } catch {
      setError("Network trouble — check your connection and try again.");
      setStatus("error");
    }
  };

  return (
    <div ref={rootRef} data-pager-ignore data-keys-local className="w-full">
      <div className="relative overflow-hidden rounded-2xl">
        <LiquidGlass radius={16} strength={9} blur={7} fill={0.13} />

        <div className="relative grid gap-x-10 gap-y-7 p-[clamp(1.1rem,2.1vw,1.75rem)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="flex flex-col gap-5">
            <p className="max-w-[46ch] text-pretty text-sm leading-relaxed text-white/70">
              {CONTACT.note}
            </p>

            <div className="flex flex-col gap-3">
              {status !== "sent" && (
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Project type"
                >
                  {["Website", "Product UI", "Motion & 3D"].map((option) => (
                    <button
                      type="button"
                      key={option}
                      aria-pressed={scope === option}
                      onClick={() => setScope(scope === option ? "" : option)}
                      className="rounded-full border border-white/25 px-3 py-2 text-sm cursor-pointer hover:border-white aria-pressed:bg-white aria-pressed:text-black"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
              <LocalTime />
              {!CONTACT.email.endsWith("@example.com") && (
                <a
                  href={`mailto:${CONTACT.email}`}
                  data-pager-ignore
                  className="w-fit text-sm text-white/75 underline decoration-white/25 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-white/70"
                >
                  {CONTACT.email}
                </a>
              )}
            </div>

            <ul className="mt-auto flex flex-wrap gap-x-7 gap-y-3 border-t border-white/12 pt-5">
              {CONTACT.links
                .filter((link) => new URL(link.href).pathname !== "/")
                .map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      data-pager-ignore
                      className={`${LABEL} inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-none`}
                    >
                      {link.label}
                      <ArrowUpRight
                        aria-hidden="true"
                        size={11}
                        strokeWidth={2}
                      />
                    </a>
                  </li>
                ))}
            </ul>
          </div>

          {status === "sent" ? (
            <div
              ref={panelRef}
              className="flex min-h-[13rem] flex-col justify-center gap-3"
            >
              <span className="flex size-9 items-center justify-center rounded-full border border-emerald-300/40 text-emerald-300">
                <Check aria-hidden="true" size={16} strokeWidth={2} />
              </span>
              <p className="font-display text-base tracking-[0.02em] text-white uppercase">
                Message sent
              </p>
              <p className="max-w-[40ch] text-sm leading-relaxed text-white/60">
                Thanks for getting in touch. I’ll reply to the address you
                shared.
              </p>
            </div>
          ) : (
            <form
              onSubmit={submit}
              noValidate
              className="flex flex-col gap-3.5"
            >
              {/* Honeypot: off-screen, not hidden, so bots still fill it. */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] size-0 opacity-0"
              />

              <div className="grid gap-3.5 sm:grid-cols-2">
                <label className="flex flex-col gap-2">
                  <span className={LABEL}>Name</span>
                  <input
                    name="name"
                    required
                    maxLength={120}
                    className={FIELD}
                    placeholder="Your name"
                  />
                </label>
                <label className="flex flex-col gap-2">
                  <span className={LABEL}>Email</span>
                  <input
                    name="email"
                    type="email"
                    required
                    maxLength={200}
                    className={FIELD}
                    placeholder="you@studio.com"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-2">
                <span className={LABEL}>Message</span>
                <textarea
                  name="message"
                  required
                  rows={4}
                  maxLength={3960}
                  className={`${FIELD} resize-none`}
                  placeholder="Tell me about your project and timing"
                />
              </label>

              {error && (
                <p role="alert" className="text-sm text-rose-300/90">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-1 inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-white/22 px-5 py-2.5 text-sm text-white/85 transition-colors duration-200 hover:border-white/50 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55"
              >
                {status === "sending" ? (
                  <>
                    <Loader2
                      aria-hidden="true"
                      size={14}
                      strokeWidth={2}
                      className="animate-spin"
                    />
                    Sending
                  </>
                ) : (
                  <>
                    Send message
                    <ArrowUpRight
                      aria-hidden="true"
                      size={14}
                      strokeWidth={1.8}
                    />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
