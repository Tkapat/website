"use client";

import { useEffect, useState } from "react";
import { audiowide } from "@/app/fonts";

export default function YearWidget() {
  const [year, setYear] = useState<number | string>("");

  useEffect(() => {
    const updateYear = () => {
      const now = new Date();
      setYear(now.getFullYear());
    };
    updateYear();
    const interval = setInterval(updateYear, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={`${audiowide.className} fixed z-50 flex items-center justify-center rounded-[2rem] text-[25px] text-transparent transition-[color,-webkit-text-stroke-color] duration-700 sm:text-[25px] md:text-[40px] lg:text-[40px]`}
      style={{ WebkitTextStroke: "0.5px var(--home-ink)" }}
    >
      <div className="translate-x-7 rotate-[-90deg] scale-x-55 sm:translate-x-7 md:translate-x-10 lg:translate-x-10">YEAR</div>
      <span className="scale-y-250 tracking-wider">{year}</span>
    </div>
  );
}
