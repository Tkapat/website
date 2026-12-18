"use client";

import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, useGSAP);

interface SplitTitleProps {
  children: React.ReactNode;
  className?: string;
}

/** Masked character reveal for page titles. */
export default function SplitTitle({ children, className = "" }: SplitTitleProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(ref.current, { type: "words", mask: "words" });
        gsap.from(split.words, {
          yPercent: 115,
          stagger: 0.055,
          duration: 0.9,
          ease: "expo.out",
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <h1 ref={ref} className={className}>
      {children}
    </h1>
  );
}
