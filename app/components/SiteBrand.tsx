"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ubuntubold, ubuntulight } from "@/app/fonts";
import { useHomeSection } from "@/lib/homeSection";
import { HOME_PALETTES } from "@/lib/homePalette";

/**
 * Global top-left identity link. Stays fixed in the same spot on every page
 * and returns to the landing page when clicked.
 */
export default function SiteBrand() {
  const pathname = usePathname() ?? "/";
  const isHome = pathname === "/";
  const section = useHomeSection();
  const palette = HOME_PALETTES[section] ?? HOME_PALETTES[0];
  const ink = isHome ? palette.ink : "#FFFFFF";

  return (
    <Link
      href="/"
      aria-label="Tirthadeep Kapat — home"
      className="fixed left-5 top-4 z-[950] text-[1.5rem]"
      style={{ color: ink, transition: "color 700ms ease, opacity 200ms ease" }}
    >
      <span className={ubuntubold.className}>Tirtha</span>
      <span className={ubuntulight.className}>
        <i>deep</i>
      </span>
    </Link>
  );
}
