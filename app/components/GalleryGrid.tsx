"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
  FaXmark,
} from "react-icons/fa6";
import { casko, instrument, poiret } from "@/app/fonts";
import { paintings } from "@/data/paintings";
import ShinyText from "./ShinyText";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const pad = (value: number) => String(value).padStart(2, "0");

const labelFor = (index: number) => paintings[index].title ?? `Sketch ${pad(index + 1)}`;

export default function GalleryGrid() {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  // Only the piece opened from the grid shares its layout with the viewer;
  // stepping to a neighbour crossfades inside the already-open stage.
  const [morphSlug, setMorphSlug] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const isOpen = activeIndex !== null;
  const active = activeIndex === null ? null : paintings[activeIndex];

  const openViewer = (index: number) => {
    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setMorphSlug(paintings[index].slug);
    setActiveIndex(index);
  };

  const closeViewer = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const step = useCallback((direction: 1 | -1) => {
    setMorphSlug(null);
    setActiveIndex((current) =>
      current === null
        ? null
        : (current + direction + paintings.length) % paintings.length
    );
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeViewer();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      } else if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "s"
      ) {
        // Deter saving artwork from the viewer.
        event.preventDefault();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastFocusedRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen, closeViewer, step]);

  const stageTransition = reduceMotion
    ? { duration: 0 }
    : {
        layout: { duration: 0.46, ease: EASE },
        opacity: { duration: 0.26, ease: EASE },
      };

  const activeRatio = active ? active.width / active.height : 1;

  return (
    <>
      <main className="relative z-10 min-h-dvh w-full overflow-x-hidden text-white">
      <div className="relative z-20 mx-auto flex min-h-dvh w-full max-w-[1480px] flex-col px-4 pb-40 pt-5 sm:px-8">
        <div className="flex items-center justify-end gap-4">
          <span
            className={cn(
              instrument.className,
              "text-[10px] uppercase tracking-[0.25em] text-white/40"
            )}
          >
            <ShinyText>Sketch / Painting</ShinyText>
          </span>
        </div>

        <header className="mt-10 flex flex-col gap-4 sm:mt-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              className={cn(
                casko.className,
                "text-[2rem] leading-tight text-white sm:text-[2.8rem]"
              )}
            >
              Gallery
            </h1>
            <p
              className={cn(
                poiret.className,
                "mt-2 max-w-xl text-[14px] leading-relaxed text-white/65 sm:text-[16px]"
              )}
            >
              Graphite, colour and quiet studies — a living sketchbook of hyperrealist work.
            </p>
          </div>
          <div
            className={cn(
              instrument.className,
              "flex items-center gap-2 pb-1 text-[10px] uppercase tracking-[0.22em] text-white/45"
            )}
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#FFAE0B]" />
            {paintings.length} pieces
          </div>
        </header>

        <section
          aria-label="Sketch and painting gallery"
          className="mt-8 columns-2 gap-3 sm:mt-10 sm:columns-3 sm:gap-4 xl:columns-4"
        >
          {paintings.map((painting, index) => {
            const label = labelFor(index);
            return (
              <motion.button
                key={painting.slug}
                type="button"
                layoutId={`painting-${painting.slug}`}
                onClick={() => openViewer(index)}
                onContextMenu={(event) => event.preventDefault()}
                onDragStart={(event) => event.preventDefault()}
                aria-label={`Open ${label}, piece ${index + 1} of ${paintings.length}`}
                className={cn(
                  "art-protected group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-[14px] border border-white/10 bg-[#0b0d12] text-left shadow-[0_10px_30px_rgba(0,0,0,0.35)] outline-none transition-[border-color,box-shadow] duration-300 hover:border-white/35 hover:shadow-[0_18px_45px_rgba(0,0,0,0.55),0_0_30px_rgba(255,174,11,0.08)] focus-visible:border-[#FFAE0B]/70 sm:mb-4 sm:rounded-[16px]"
                )}
                style={{
                  aspectRatio: `${painting.width} / ${painting.height}`,
                  backgroundImage: `url(${painting.blur})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.55, ease: EASE }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
              >
                <Image
                  src={`/paintings/${painting.slug}-sm.webp`}
                  alt=""
                  fill
                  unoptimized
                  draggable={false}
                  loading={index < 4 ? "eager" : "lazy"}
                  sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
                  onContextMenu={(event) => event.preventDefault()}
                  onDragStart={(event) => event.preventDefault()}
                  className="pointer-events-none select-none object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10 opacity-70 transition-opacity duration-500 group-hover:opacity-100"
                />

                <span
                  aria-hidden="true"
                  className={cn(
                    instrument.className,
                    "pointer-events-none absolute left-2.5 top-2.5 rounded-full border border-white/12 bg-black/35 px-2 py-0.5 text-[8px] tracking-[0.18em] text-white/70 backdrop-blur-md sm:left-3 sm:top-3 sm:text-[9px]"
                  )}
                >
                  {pad(index + 1)}
                </span>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-2.5 flex h-7 w-7 translate-y-1 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/85 opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:right-3 sm:top-3"
                >
                  <FaExpand size={9} />
                </span>

                {painting.title && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      poiret.className,
                      "pointer-events-none absolute inset-x-3 bottom-2.5 translate-y-1 text-[13px] text-white/90 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:bottom-3 sm:text-[15px]"
                    )}
                  >
                    {painting.title}
                  </span>
                )}
              </motion.button>
            );
          })}
        </section>

        <p
          className={cn(
            instrument.className,
            "mt-8 text-center text-[9px] uppercase tracking-[0.22em] text-white/30"
          )}
        >
          Click a piece to view · Artwork © Tirthadeep Kapat
        </p>
      </div>
    </main>

    <AnimatePresence>
        {active && activeIndex !== null && (
          <motion.div
            key="painting-viewer"
            role="dialog"
            aria-modal="true"
            aria-label={`${labelFor(activeIndex)} — image viewer`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.28, ease: EASE }}
            className="fixed inset-0 z-[1200] flex items-center justify-center"
            onContextMenu={(event) => event.preventDefault()}
            onDragStart={(event) => event.preventDefault()}
            onTouchStart={(event) => {
              if (event.touches.length === 1) {
                touchStart.current = {
                  x: event.touches[0].clientX,
                  y: event.touches[0].clientY,
                };
              }
            }}
            onTouchEnd={(event) => {
              const start = touchStart.current;
              touchStart.current = null;
              if (!start || event.changedTouches.length === 0) return;
              const dx = event.changedTouches[0].clientX - start.x;
              const dy = event.changedTouches[0].clientY - start.y;
              if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                step(dx < 0 ? 1 : -1);
              }
            }}
          >
            <motion.div
              aria-hidden="true"
              onClick={closeViewer}
              className="absolute inset-0 cursor-zoom-out bg-black/86 backdrop-blur-xl"
            />

            <div className="pointer-events-none relative z-10 flex h-full w-full items-center justify-center px-3 pb-16 pt-14 sm:px-16 sm:pb-16 sm:pt-16">
              <motion.div
                layout
                layoutId={morphSlug ? `painting-${morphSlug}` : undefined}
                transition={stageTransition}
                className="art-protected pointer-events-auto relative overflow-hidden rounded-[16px] border border-white/15 bg-[#090b10] shadow-[0_30px_120px_rgba(0,0,0,0.78)]"
                style={{
                  width: `min(94vw, calc(80dvh * ${activeRatio.toFixed(4)}), 1400px)`,
                  aspectRatio: `${active.width} / ${active.height}`,
                  backgroundImage: `url(${active.blur})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
                onContextMenu={(event) => event.preventDefault()}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={active.slug}
                    initial={{ opacity: 0, scale: 1.025 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { duration: 0.32, ease: EASE }
                    }
                    className="absolute inset-0"
                  >
                    <Image
                      src={`/paintings/${active.slug}-lg.webp`}
                      alt={`${labelFor(activeIndex)} — sketch / painting by Tirthadeep Kapat`}
                      fill
                      unoptimized
                      draggable={false}
                      sizes="94vw"
                      onContextMenu={(event) => event.preventDefault()}
                      onDragStart={(event) => event.preventDefault()}
                      className="pointer-events-none select-none object-contain"
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeViewer}
              aria-label="Close viewer"
              className="fixed right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/18 bg-black/45 text-white/80 backdrop-blur-md transition duration-200 hover:border-[#FFAE0B]/60 hover:text-white active:scale-95 sm:right-6 sm:top-6 sm:h-11 sm:w-11"
            >
              <FaXmark size={14} />
            </button>

            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous painting"
              className="fixed left-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/18 bg-black/45 text-white/80 backdrop-blur-md transition duration-200 hover:border-[#FFAE0B]/60 hover:text-white active:scale-95 sm:left-6 sm:h-11 sm:w-11"
            >
              <FaChevronLeft size={12} />
            </button>

            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next painting"
              className="fixed right-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/18 bg-black/45 text-white/80 backdrop-blur-md transition duration-200 hover:border-[#FFAE0B]/60 hover:text-white active:scale-95 sm:right-6 sm:h-11 sm:w-11"
            >
              <FaChevronRight size={12} />
            </button>

            <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
              <div
                className={cn(
                  instrument.className,
                  "glass-lite flex max-w-full items-center gap-2.5 rounded-full px-4 py-2 text-[9px] uppercase tracking-[0.2em] text-white/70 sm:text-[10px]"
                )}
              >
                <span className="shrink-0 text-white/85">
                  {pad(activeIndex + 1)} / {pad(paintings.length)}
                </span>
                {active.title && (
                  <>
                    <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-[#FFAE0B]" />
                    <span className={cn(poiret.className, "truncate text-[12px] normal-case tracking-normal text-white/85 sm:text-[13px]")}>
                      {active.title}
                    </span>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
