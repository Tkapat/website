"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { casko, ubuntulight, leckerli, instrument } from "@/app/fonts";
import { AnimFromStart, AnimFromEnd, AnimLine, Rotate } from "./Animations";
import { FaArrowRightLong } from "react-icons/fa6";
import { usePager } from "@/hooks/usePager";
import { setHomeSection } from "@/lib/homeSection";
import { HOME_PALETTES } from "@/lib/homePalette";
import { cn } from "@/lib/utils";

const sectionsData = [
  {
    id: 1,
    title_p_1: "Computer",
    title_p_2: "Science",
    box_1: "Pursuing my degree in Computer Science & Engineering",
    box_2: "Projects",
    href: "/projects?category=computer",
  },
  {
    id: 2,
    title_p_1: "Space",
    title_p_2: "Science",
    box_1: "Passionate about space & astronomy. Pursuing a Minor degree in Astronomy.",
    box_2: "Projects",
    href: "/projects?category=space",
  },
  {
    id: 3,
    title_p_1: "Sketch",
    title_p_2: "Painting",
    box_1: "Hyperrealism is my favourite thing about making sketches.",
    box_2: "Gallery",
    href: "/gallery",
  },
];

export default function SectionLayout() {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const { index: activeIndex, setIndex } = usePager(sectionsData.length);
  const section = sectionsData[activeIndex];
  const palette = HOME_PALETTES[activeIndex] ?? HOME_PALETTES[0];

  // Tell the persistent background which section is on screen so its chrome
  // tint and the HUD ink can morph together.
  useEffect(() => {
    setHomeSection(activeIndex);
  }, [activeIndex]);

  const theme = {
    "--home-ink": palette.ink,
    "--home-soft": palette.soft,
    "--home-chip": palette.chip,
    "--home-accent": palette.accent,
  } as CSSProperties;

  return (
    <div className="z-[60]" style={theme}>
      <div className="pointer-events-none fixed inset-0 flex touch-none items-center justify-center">
        <div className="relative top-[-70] flex items-center justify-center">
          <AnimatePresence>
            <motion.div
              key={`halo-${activeIndex}`}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 0.55, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[28rem] sm:w-[28rem]"
              style={{
                background: `radial-gradient(circle, ${palette.glow}2e 0%, rgba(0,0,0,0) 68%)`,
              }}
            />
          </AnimatePresence>

          <div className="grid h-20 w-[min(24rem,calc(100vw-1.5rem))] grid-cols-[50%_50%] gap-x-3 text-[clamp(1.45rem,7.6vw,2rem)] md:w-[44rem] md:text-[3.75rem] lg:w-[47rem] lg:text-[4rem]">
            <AnimFromEnd
              key={`t1-${activeIndex}`}
              trigger={activeIndex}
              className={`${casko.className} flex items-center justify-end whitespace-nowrap text-[color:var(--home-ink)] transition-colors duration-700`}
            >
              {section.title_p_1}
            </AnimFromEnd>

            <div
              className={`${ubuntulight.className} pointer-events-auto flex items-center justify-center text-[9px] text-[color:var(--home-ink)] transition-colors duration-700 sm:text-[10px] lg:text-[13px]`}
            >
              {section.href ? (
                <motion.button
                  whileHover={{ scale: 1.06, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 380, damping: 22 }}
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                  onClick={() => router.push(section.href as string)}
                  className="flex h-[1rem] w-[4rem] cursor-pointer items-center justify-center rounded-[5px] border border-[color:var(--home-chip)] bg-white/[0.04] backdrop-blur-sm transition-colors hover:border-[color:var(--home-accent)] sm:h-[1rem] sm:w-[4rem] md:h-[1.3rem] md:w-[4.5rem] lg:h-[1.3rem] lg:w-[4.5rem]"
                >
                  {section.box_2}
                  <Rotate trigger={isHovered}>
                    <FaArrowRightLong size={10} className="ml-1 -rotate-45" />
                  </Rotate>
                </motion.button>
              ) : (
                <button
                  type="button"
                  disabled
                  title="Coming soon"
                  className="flex h-[1rem] w-[4rem] cursor-not-allowed items-center justify-center rounded-[5px] border border-[color:var(--home-chip)] text-[color:var(--home-soft)] transition-colors sm:h-[1rem] sm:w-[4rem] md:h-[1.3rem] md:w-[4.5rem] lg:h-[1.3rem] lg:w-[4.5rem]"
                >
                  {section.box_2}
                </button>
              )}
            </div>

            <AnimLine
              className={`${ubuntulight.className} flex items-center justify-end text-right text-[9px] text-[color:var(--home-soft)] transition-colors duration-700 sm:text-[10px] lg:text-[14px]`}
            >
              {section.box_1}
            </AnimLine>

            <AnimFromStart
              key={`t2-${activeIndex}`}
              trigger={activeIndex}
              className={`${leckerli.className} left-0 flex items-center justify-start whitespace-nowrap text-[color:var(--home-ink)] transition-colors duration-700`}
            >
              {section.title_p_2}
            </AnimFromStart>
          </div>
        </div>
      </div>

      <div className="fixed bottom-28 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3">
        {sectionsData.map((item, dotIndex) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setIndex(dotIndex)}
            aria-label={`Go to section ${dotIndex + 1}`}
            aria-current={dotIndex === activeIndex ? "true" : undefined}
            style={{
              backgroundColor:
                dotIndex === activeIndex ? palette.accent : palette.dot,
            }}
            className={cn(
              "relative h-1.5 overflow-hidden rounded-full transition-all duration-300",
              dotIndex === activeIndex ? "w-6" : "w-1.5 hover:opacity-100"
            )}
          >
            {dotIndex === activeIndex && (
              <motion.span
                layoutId="section-dot-glow"
                className="absolute inset-0 rounded-full"
                style={{ background: palette.accent }}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
          </button>
        ))}
      </div>

      <div
        className={`${instrument.className} pointer-events-none fixed bottom-[8.5rem] left-1/2 z-50 -translate-x-1/2 text-[9px] uppercase tracking-[0.32em] text-[color:var(--home-soft)] transition-colors duration-700`}
      >
        {String(activeIndex + 1).padStart(2, "0")} / {String(sectionsData.length).padStart(2, "0")}
      </div>
    </div>
  );
}
