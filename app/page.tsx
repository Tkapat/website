"use client";

import type { CSSProperties } from "react";
import { ubuntulight } from "@/app/fonts";
import { useState } from "react";
import CurTime from "./components/time";
import YearWidget from "./components/yearWidget";
import Quote from "./components/quote";
import SectionLayout from "./components/SectionLayout";
import LoadingPage from "./components/loadingPage";
import { useHomeSection } from "@/lib/homeSection";
import { HOME_PALETTES } from "@/lib/homePalette";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const activeSection = useHomeSection();
  const palette = HOME_PALETTES[activeSection] ?? HOME_PALETTES[0];

  const theme = {
    "--home-ink": palette.ink,
    "--home-soft": palette.soft,
  } as CSSProperties;

  return (
    <div
      className="body custom-scrollbar fixed z-0 h-dvh w-screen"
      style={theme}
    >
      {isLoading && <LoadingPage key="loader" onComplete={() => setIsLoading(false)} />}

      <SectionLayout />

      <div className="fixed right-5 top-6 z-50 flex items-center justify-center rounded-[2rem] text-[10px] text-[color:var(--home-ink)] transition-colors duration-700">
        <div className={`${ubuntulight.className} text-[color:var(--home-soft)] transition-colors duration-700`}>
          <CurTime />
        </div>
      </div>

      <div className="fixed right-46 top-20 z-[60] opacity-35 sm:right-30 sm:top-20 md:left-50 md:top-30 lg:left-20 lg:top-30">
        <div className={`${ubuntulight.className} text-[color:var(--home-ink)] transition-colors duration-700`}>
          <YearWidget />
        </div>
      </div>

      <div className="fixed bottom-38 left-[-20] z-50 opacity-30 sm:bottom-35 sm:left-[-20] md:bottom-25 md:left-[-65] lg:bottom-25 lg:left-[-65]">
        <Quote />
      </div>
    </div>
  );
}
