"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import LiquidChrome from "./reactbits/LiquidChrome";
import Prism from "./reactbits/Prism";
import { useHomeSection } from "@/lib/homeSection";
import { HOME_PALETTES, type HomePalette } from "@/lib/homePalette";

type RoutePalette = Pick<HomePalette, "chrome" | "glow" | "speed" | "amplitude" | "exposure">;

const ROUTE_PALETTES: Record<"projects" | "publications", RoutePalette> = {
  projects: { chrome: "#7FA8FF", glow: "#7FA8FF", speed: 0.15, amplitude: 0.36, exposure: 1.05 },
  publications: { chrome: "#C9A0FF", glow: "#C9A0FF", speed: 0.16, amplitude: 0.34, exposure: 1.05 },
};

const FALLBACK: RoutePalette = {
  chrome: "#FFAE0B",
  glow: "#FFAE0B",
  speed: 0.17,
  amplitude: 0.32,
  exposure: 1.05,
};

/**
 * One persistent WebGL background for the whole site.
 *
 * LiquidChrome stays mounted between non-contact routes so the tint can morph
 * smoothly as you navigate or page between home sections; Prism takes over on
 * the contact page and the two layers cross-fade instead of hard-cutting.
 */
export default function SiteBackground() {
  const pathname = usePathname() ?? "/";
  const isContact = pathname.startsWith("/contact");
  const isHome = pathname === "/";
  const isGallery = pathname.startsWith("/gallery");
  const isProjects = pathname.startsWith("/projects");
  const isPublications = pathname.startsWith("/publications");
  const homeSection = useHomeSection();
  const homePalette = HOME_PALETTES[homeSection] ?? HOME_PALETTES[0];
  const galleryPalette = HOME_PALETTES[2] ?? HOME_PALETTES[0];

  const palette: RoutePalette = isHome
    ? homePalette
    : isGallery
      ? galleryPalette
      : isProjects
        ? ROUTE_PALETTES.projects
        : isPublications
          ? ROUTE_PALETTES.publications
          : FALLBACK;

  // The sketch gallery shares the home Sketch / Painting dark-silver backdrop.
  const isSilver = isGallery || (isHome && Boolean(homePalette.silver));

  const [showLiquid, setShowLiquid] = useState(!isContact);
  const [showPrism, setShowPrism] = useState(isContact);

  useEffect(() => {
    const showTimer = window.setTimeout(() => {
      if (isContact) setShowPrism(true);
      else setShowLiquid(true);
    }, 0);
    const hideTimer = window.setTimeout(() => {
      if (isContact) setShowLiquid(false);
      else setShowPrism(false);
    }, 900);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [isContact]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black">
      {/* Soft bloom: solid colour masked by a radial gradient so the colour
          itself transitions smoothly instead of snapping between gradients. */}
      <div
        className="absolute inset-0 opacity-[0.14] transition-colors duration-1000 ease-out"
        style={{
          backgroundColor: palette.glow,
          WebkitMaskImage:
            "radial-gradient(ellipse at 50% 38%, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 62%)",
          maskImage:
            "radial-gradient(ellipse at 50% 38%, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 62%)",
        }}
      />

      {showLiquid && (
        <div
          className="absolute inset-0 transition-opacity duration-1000 ease-out"
          style={{ opacity: isContact ? 0 : 1 }}
        >
          {/* Grade/roughness are shader uniforms, not CSS filters, so the
              canvas keeps animating without a filter re-rasterisation hitch. */}
          <LiquidChrome
            color={palette.chrome}
            speed={palette.speed}
            amplitude={palette.amplitude}
            frequencyX={2.7}
            frequencyY={2.4}
            detail={4}
            depth={0.95}
            roughness={isSilver ? 0.14 : 0.3}
            exposure={palette.exposure}
            contrast={isSilver ? 1.55 : 1}
            brightness={isSilver ? 1.12 : 1}
            saturation={isSilver ? 0.6 : 1}
            maxDevicePixelRatio={1.5}
            interactive
            intro={false}
            className="h-full w-full"
            style={{}}
          />
        </div>
      )}

      {showPrism && (
        <div
          className="absolute inset-0 transition-opacity duration-700 ease-out"
          style={{ opacity: isContact ? 1 : 0 }}
        >
          <Prism
            animationType="3drotate"
            timeScale={0.16}
            height={3.5}
            baseWidth={5.5}
            scale={1.35}
            glow={1.15}
            saturation={1.6}
            colors={["#FFAE0B", "#FF8A4C", "#7FA8FF", "#C9A0FF", "#F5F5F7"]}
            resolution={0.5}
            offset={{ x: 0, y: 40 }}
            dpr={1.5}
            interactive
            intro={false}
            className="h-full w-full"
            style={{}}
          />
        </div>
      )}

      {/* Sketch section: dark silver veil with alternating bright/black bands. */}
      <div
        className="absolute inset-0 transition-opacity duration-1000 ease-out"
        style={{
          opacity: isSilver ? 0.3 : 0,
          background:
            "linear-gradient(155deg, #C4CAD4 0%, #5B626F 26%, #06070A 48%, #98A0AD 68%, #0B0D11 86%, #B8BEC9 100%)",
        }}
      />

      {/* Sketch contrast: glossy black depth + crisp silver reflections. */}
      <div
        className="absolute inset-0 transition-opacity duration-1000 ease-out"
        style={{
          opacity: isSilver ? 1 : 0,
          background: [
            "linear-gradient(128deg, rgba(240,243,248,0.34) 0%, rgba(240,243,248,0.08) 13%, rgba(0,0,0,0) 28%)",
            "radial-gradient(44% 36% at 72% 16%, rgba(226,232,240,0.34) 0%, rgba(160,168,180,0.09) 46%, rgba(0,0,0,0) 72%)",
            "radial-gradient(52% 44% at 18% 86%, rgba(170,177,189,0.2) 0%, rgba(0,0,0,0) 64%)",
            "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 16%, rgba(0,0,0,0.8) 100%)",
          ].join(", "),
        }}
      />

      {/* Readability scrim. Contact stays lighter so the Prism stays vivid. */}
      <div
        className="absolute inset-0 transition-colors duration-1000 ease-out"
        style={{ backgroundColor: isSilver ? "rgba(0,0,0,0.32)" : "rgba(0,0,0,0.38)" }}
      />
      <div
        className={
          isContact
            ? "absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.1)_20%,rgba(0,0,0,0.62)_100%)]"
            : "absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_16%,rgba(0,0,0,0.64)_100%)]"
        }
      />
      <div
        className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 to-transparent transition-opacity duration-1000 ease-out"
        style={{ opacity: isSilver ? 1 : 0.9 }}
      />
    </div>
  );
}
