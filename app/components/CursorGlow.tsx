"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/** Desktop-only soft radial glow that follows the cursor. */
export default function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const moveX = gsap.quickTo(node, "x", { duration: 0.35, ease: "power2.out" });
    const moveY = gsap.quickTo(node, "y", { duration: 0.35, ease: "power2.out" });

    const onMove = (event: PointerEvent) => {
      moveX(event.clientX);
      moveY(event.clientY);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.15] blur-[2px] md:block"
      style={{
        background: "radial-gradient(circle, rgba(255,174,11,0.85) 0%, rgba(120,150,255,0.25) 45%, transparent 70%)",
      }}
    />
  );
}
