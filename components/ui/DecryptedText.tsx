"use client";

import { useEffect, useMemo, useRef, useState, type HTMLAttributes } from "react";

interface DecryptedTextProps extends HTMLAttributes<HTMLSpanElement> {
  text: string;
  speed?: number;
  sequential?: boolean;
  revealDirection?: "start" | "end" | "center" | "random";
  characters?: string;
  encryptedClassName?: string;
  animateOn?: "mount" | "view";
  hold?: boolean;
  onComplete?: () => void;
}

const isSpace = (character: string) => /\s/.test(character);

export default function DecryptedText({
  text,
  speed = 52,
  sequential = true,
  revealDirection = "center",
  characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/[]{}",
  className = "",
  encryptedClassName = "",
  animateOn = "mount",
  hold = false,
  onComplete,
  ...props
}: DecryptedTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const completeRef = useRef(onComplete);
  const chars = useMemo(() => Array.from(text), [text]);
  const pool = useMemo(() => Array.from(characters), [characters]);
  const [revealed, setRevealed] = useState(() => chars.map(isSpace));
  const [scrambled, setScrambled] = useState(chars);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const order = chars
      .map((character, index) => (isSpace(character) ? -1 : index))
      .filter((index) => index >= 0);
    const middle = (chars.length - 1) / 2;

    if (revealDirection === "end") order.reverse();
    if (revealDirection === "center") order.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
    if (revealDirection === "random") order.sort(() => Math.random() - 0.5);

    let interval = 0;
    let observer: IntersectionObserver | undefined;

    const play = () => {
      if (reduceMotion) {
        setRevealed(chars.map(() => true));
        setScrambled(chars);
        completeRef.current?.();
        return;
      }

      let step = 0;
      interval = window.setInterval(() => {
        setScrambled((current) =>
          current.map((character, index) =>
            isSpace(chars[index])
              ? chars[index]
              : pool[(index * 11 + step * 7) % Math.max(1, pool.length)] ?? character,
          ),
        );

        if (hold) return;

        if (sequential) {
          const index = order[step];
          if (index !== undefined) {
            setRevealed((current) => current.map((value, currentIndex) => value || currentIndex === index));
          }
        }

        step += 1;
        if (step >= (sequential ? order.length : 9)) {
          window.clearInterval(interval);
          setRevealed(chars.map(() => true));
          setScrambled(chars);
          completeRef.current?.();
        }
      }, Math.max(24, speed));
    };

    if (animateOn === "view") {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          play();
        },
        { threshold: 0.3 },
      );
      observer.observe(node);
    } else {
      play();
    }

    return () => {
      window.clearInterval(interval);
      observer?.disconnect();
    };
  }, [animateOn, chars, hold, pool, revealDirection, sequential, speed]);

  return (
    <span ref={rootRef} className={`inline-block whitespace-pre ${className}`} {...props}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {chars.map((character, index) => (
          <span
            key={`${character}-${index}`}
            className={revealed[index] ? "" : encryptedClassName}
            style={{
              display: "inline-block",
              minWidth: isSpace(character) ? "0.35em" : undefined,
              opacity: revealed[index] ? 1 : 0.42,
              transition: "color 280ms ease, opacity 280ms ease",
            }}
          >
            {isSpace(character) ? " " : revealed[index] ? character : scrambled[index]}
          </span>
        ))}
      </span>
    </span>
  );
}
