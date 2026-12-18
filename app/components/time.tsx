"use client";

import { useEffect, useState } from "react";
import GlassSurface from "./GlassSurface";

export default function CurTime() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <GlassSurface className="flex h-6 w-20 items-center justify-center rounded-[2rem] text-[10px] text-[color:var(--home-ink)] transition-colors duration-700 sm:w-20 sm:text-[9px] md:w-25 md:text-[10px] lg:w-28 lg:text-[12px]">
      <span className="tracking-wider">{time} IST</span>
    </GlassSurface>
  );
}
