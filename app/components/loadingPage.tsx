"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { poiret, instrument } from "@/app/fonts";
import LoaderCircle from "./circle";

interface Props {
  onComplete: () => void;
}

const MIN_DURATION = 420;
const MAX_FONT_WAIT = 700;
const STORAGE_KEY = "infinityx:intro-played";

const emptySubscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

export default function LoadingPage({ onComplete }: Props) {
  const [counter, setCounter] = useState(0);
  const isClient = useIsClient();
  const overlayRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);
  const doneRef = useRef(onComplete);

  useEffect(() => {
    doneRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!isClient) return;
    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      try {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* storage can be blocked; the loader still completes */
      }
      gsap.to(overlayRef.current, {
        opacity: 0,
        scale: 1.03,
        duration: 0.35,
        ease: "power2.inOut",
        onComplete: () => doneRef.current(),
      });
    };

    let alreadyPlayed = false;
    try {
      alreadyPlayed = window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      alreadyPlayed = false;
    }
    if (alreadyPlayed) {
      const instant = window.setTimeout(finish, 80);
      return () => window.clearTimeout(instant);
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = performance.now();
    const progress = { value: 0 };

    const fontWait = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((resolve) => window.setTimeout(resolve, MAX_FONT_WAIT)),
    ]);

    let cancelled = false;
    fontWait.then(() => {
      if (cancelled) return;
      const elapsed = performance.now() - started;
      const wait = Math.max(0, MIN_DURATION - elapsed);
      window.setTimeout(() => {
        if (cancelled) return;
        if (reduce) {
          setCounter(100);
          finish();
          return;
        }
        gsap.to(progress, {
          value: 100,
          duration: 0.45,
          ease: "power2.out",
          onUpdate: () => setCounter(Math.round(progress.value)),
          onComplete: finish,
        });
      }, wait);
    });

    return () => {
      cancelled = true;
      gsap.killTweensOf(progress);
    };
  }, [isClient]);

  if (!isClient) return null;

  return createPortal(
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[10000] flex w-screen items-center justify-center bg-[#03050b] text-white"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(255,174,11,0.18) 0%, rgba(0,0,0,0) 55%), radial-gradient(circle at 20% 80%, rgba(127,168,255,0.16) 0%, rgba(0,0,0,0) 50%)",
        }}
      />
      <div className="relative z-10 flex flex-col items-center justify-center gap-4">
        <div className="relative flex items-center justify-center">
          <LoaderCircle progress={counter} />
          <div className={`absolute ${poiret.className} text-[30px] text-white`}>{counter}%</div>
        </div>
        <div className={`${instrument.className} text-[9px] uppercase tracking-[0.4em] text-white/45`}>
          infinityx
        </div>
      </div>
    </div>,
    document.body
  );
}
