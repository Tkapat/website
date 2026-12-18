"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum tilt in degrees at the card edges. */
  maxTilt?: number;
}

/**
 * Cursor-tracking 3D tilt. Rotation follows the pointer across the card while
 * a soft specular glare shifts with it. Desktop fine pointers only; disabled
 * for touch and reduced-motion users.
 */
export default function TiltCard({ children, className = "", maxTilt = 10 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.set(node, {
      transformPerspective: 1050,
      transformOrigin: "50% 50%",
      rotationX: 0,
      rotationY: 0,
      scale: 1,
    });

    const rotateX = gsap.quickTo(node, "rotationX", { duration: 0.45, ease: "power3.out" });
    const rotateY = gsap.quickTo(node, "rotationY", { duration: 0.45, ease: "power3.out" });
    const scaleX = gsap.quickTo(node, "scaleX", { duration: 0.4, ease: "power3.out" });
    const scaleY = gsap.quickTo(node, "scaleY", { duration: 0.4, ease: "power3.out" });

    const setGlare = (x: number, y: number, opacity: number) => {
      node.style.setProperty("--tilt-x", `${x}%`);
      node.style.setProperty("--tilt-y", `${y}%`);
      node.style.setProperty("--tilt-glare", `${opacity}`);
    };

    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      // Normalised cursor position, clamped so fast edge exits stay stable.
      const px = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
      const py = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));

      rotateY(px * maxTilt * 2);
      rotateX(-py * maxTilt * 2);
      scaleX(1.018);
      scaleY(1.018);
      setGlare((px + 0.5) * 100, (py + 0.5) * 100, 1);

      // Drive a matching shifted drop shadow via CSS variables.
      node.style.setProperty("--tilt-shadow-x", `${(-px * 26).toFixed(2)}px`);
      node.style.setProperty("--tilt-shadow-y", `${(18 - py * 18).toFixed(2)}px`);
    };

    const onLeave = () => {
      rotateX(0);
      rotateY(0);
      scaleX(1);
      scaleY(1);
      setGlare(50, 50, 0);
      node.style.setProperty("--tilt-shadow-x", "0px");
      node.style.setProperty("--tilt-shadow-y", "0px");
    };

    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerleave", onLeave);
    node.addEventListener("pointercancel", onLeave);
    return () => {
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerleave", onLeave);
      node.removeEventListener("pointercancel", onLeave);
      gsap.killTweensOf(node);
    };
  }, [maxTilt]);

  return (
    <div ref={ref} className={`tilt-card relative will-change-transform ${className}`}>
      {children}
      <span aria-hidden="true" className="tilt-glare pointer-events-none absolute inset-0 z-20" />
    </div>
  );
}
