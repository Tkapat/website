"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ubuntumd } from "@/app/fonts";
import { cn } from "@/lib/utils";
import GlassSurface from "./GlassSurface";

type NavItem = {
  label: string;
  href: string;
  soon?: boolean;
};

const navItems: NavItem[] = [
  { label: "Projects", href: "/projects" },
  { label: "Publications", href: "/publications" },
  { label: "Contact", href: "/contact" },
  { label: "Gallery", href: "/gallery" },
];

/**
 * Primary navigation. The outer pill is SVG glass; every item is its own
 * liquid-glass chip with a specular sheen so the highlight can slide between
 * items without per-item SVG filters.
 */
export default function Sidebar() {
  const pathname = usePathname() ?? "/";
  const reduceMotion = useReducedMotion();

  return (
    <GlassSurface
      width="min(440px, calc(100vw - 16px))"
      height={62}
      borderRadius={31}
      backgroundOpacity={0.36}
      displace={0.3}
      distortionScale={-45}
      redOffset={0}
      greenOffset={0}
      blueOffset={0}
      className="z-50"
    >
      <nav
        aria-label="Primary"
        className={cn(
          ubuntumd.className,
          "relative flex h-full w-full items-center justify-center gap-1.5 overflow-hidden rounded-full",
          "border border-white/12 bg-[#05070c]/25 p-2 text-white"
        )}
      >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
      />

      {navItems.map((item, index) => {
        const active = item.href
          ? pathname === item.href || pathname.startsWith(`${item.href}/`)
          : false;

        const label = (
          <>
            {active && (
              <motion.span
                layoutId="nav-active-pill"
                className="absolute inset-0 z-[1] rounded-full border border-[#FFAE0B]/55 bg-gradient-to-b from-[#FFAE0B]/30 via-[#FFAE0B]/14 to-[#FFAE0B]/8 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_0_22px_rgba(255,174,11,0.3)]"
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 430, damping: 36, mass: 0.7 }
                }
              />
            )}
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * index + 0.08, duration: 0.35 }}
              className={cn(
                "relative z-10 whitespace-nowrap text-[9px] tracking-[0.04em] sm:text-[10.5px] sm:tracking-[0.05em] lg:text-[12px]",
                active ? "text-white" : "text-white/72 group-hover:text-white",
                item.soon && "text-white/42 group-hover:text-white/55"
              )}
            >
              {item.label}
            </motion.span>
            {item.soon && (
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 h-1 w-1 rounded-full bg-[#FFAE0B]/70"
              />
            )}
          </>
        );

        const className = cn(
          "liquid-chip group relative flex h-[40px] min-w-0 max-w-[100px] flex-1 items-center justify-center rounded-full px-0.5 sm:px-1",
          "transition-colors duration-200",
          item.soon && "cursor-not-allowed opacity-80"
        );

        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={className}
          >
            {label}
          </Link>
        );
      })}
      </nav>
    </GlassSurface>
  );
}
