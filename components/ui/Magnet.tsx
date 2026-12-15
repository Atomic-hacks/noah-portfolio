"use client";

import { useRef, type HTMLAttributes, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

interface MagnetProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: number;
  strength?: number;
  maxOffset?: number;
  scale?: number;
}

export default function Magnet({
  children,
  padding = 28,
  strength = 0.34,
  maxOffset = 11,
  scale = 1.08,
  className = "",
  ...props
}: MagnetProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const target = targetRef.current;
      if (!wrapper || !target) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // quickTo is GSAP's tool for pointer-rate updates: it reuses one tween
      // per property instead of allocating a new one per event, and rides the
      // shared ticker rather than a private rAF loop.
      // 0.45s read as the icon trailing the cursor rather than being pulled
      // by it. Pointer-tracked motion wants to feel attached.
      const moveX = gsap.quickTo(target, "x", { duration: 0.32, ease: "power3" });
      const moveY = gsap.quickTo(target, "y", { duration: 0.32, ease: "power3" });
      const resize = gsap.quickTo(target, "scale", { duration: 0.28, ease: "power3" });

      const clamp = gsap.utils.clamp(-maxOffset, maxOffset);

      const onPointerMove = (event: PointerEvent) => {
        const bounds = wrapper.getBoundingClientRect();
        const dx = event.clientX - (bounds.left + bounds.width / 2);
        const dy = event.clientY - (bounds.top + bounds.height / 2);
        const reach = Math.max(bounds.width, bounds.height) / 2 + padding;
        const near = Math.hypot(dx, dy) <= reach;

        moveX(near ? clamp(dx * strength) : 0);
        moveY(near ? clamp(dy * strength) : 0);
        resize(near ? scale : 1);
      };

      const reset = () => {
        moveX(0);
        moveY(0);
        resize(1);
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("blur", reset);

      return () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("blur", reset);
      };
    },
    { scope: wrapperRef, dependencies: [maxOffset, padding, scale, strength] },
  );

  return (
    <div ref={wrapperRef} className={`relative grid place-items-center ${className}`} {...props}>
      <div ref={targetRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
