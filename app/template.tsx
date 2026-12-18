"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/**
 * Route transition: content fades in while a black veil lifts off the liquid
 * chrome. Only opacity is animated on the content wrapper so `position: fixed`
 * HUD elements keep using the viewport as their containing block.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" });
        gsap.fromTo(
          veilRef.current,
          { opacity: 0.9 },
          {
            opacity: 0,
            duration: 0.7,
            ease: "power2.out",
            onComplete: () => {
              gsap.set(veilRef.current, { display: "none" });
            },
          }
        );
      });
      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <div ref={ref}>
      <div ref={veilRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5000] bg-black" />
      {children}
    </div>
  );
}
