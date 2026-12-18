"use client";

import { poiret } from "@/app/fonts";

export default function Quote() {
  return (
    <div className="relative flex">
      <div className={`${poiret.className} relative rotate-[-90deg] text-[2rem] text-[color:var(--home-ink)] transition-colors duration-700 sm:text-[2rem] md:text-[4rem] lg:text-[4rem]`}>
        exploring
      </div>
      <div className={`${poiret.className} relative right-14 top-5 text-[3rem] text-[color:var(--home-ink)] transition-colors duration-700 sm:right-14 md:right-25 md:top-13 lg:right-25 lg:top-13 lg:text-[5rem]`}>
        life
      </div>
      <div className={`${poiret.className} relative right-27 top-17 text-[1.5rem] text-[color:var(--home-ink)] transition-colors duration-700 md:right-48 md:top-31.5 lg:right-48 lg:top-31.5 lg:text-[3rem]`}>
        <span className={`${poiret.className} mr-1 text-[1rem] text-[color:var(--home-ink)] transition-colors duration-700 sm:mr-1 md:mr-2 lg:text-[2rem]`}>&</span>
        Universe
      </div>
    </div>
  );
}
