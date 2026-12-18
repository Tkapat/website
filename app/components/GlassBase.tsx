"use client";

import React, { memo, useEffect, useId, useRef, useState } from "react";
import "./GlassSurface.css";

export interface GlassSurfaceProps {
  children?: React.ReactNode;
  width?: number | string;
  height?: number | string;
  backdropFilter?: number;
  borderRadius?: number;
  borderWidth?: number;
  brightness?: number;
  opacity?: number;
  blur?: number;
  displace?: number;
  backgroundOpacity?: number;
  saturation?: number;
  distortionScale?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  xChannel?: "R" | "G" | "B";
  yChannel?: "R" | "G" | "B";
  mixBlendMode?: React.CSSProperties["mixBlendMode"];
  className?: string;
  style?: React.CSSProperties;
}

const SVG_FILTER_MAX_AREA = 120_000;

let chromiumFilterSupport: boolean | null = null;
const detectChromiumFilterSupport = () => {
  if (chromiumFilterSupport != null) return chromiumFilterSupport;
  if (typeof window === "undefined") return false;
  const isWebkit = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
  const isFirefox = /Firefox/.test(navigator.userAgent);
  if (isWebkit || isFirefox) {
    chromiumFilterSupport = false;
    return false;
  }
  const probe = document.createElement("div");
  probe.style.backdropFilter = "url(#glass-probe)";
  chromiumFilterSupport = probe.style.backdropFilter !== "";
  return chromiumFilterSupport;
};

const GlassBase: React.FC<GlassSurfaceProps> = ({
  children,
  width,
  height,
  borderRadius = 20,
  borderWidth = 0.05,
  brightness = 50,
  opacity = 0.93,
  blur = 10,
  displace = 0.5,
  backgroundOpacity = 0,
  saturation = 1,
  distortionScale = -180,
  redOffset = 0,
  greenOffset = 10,
  blueOffset = 20,
  xChannel = "R",
  yChannel = "G",
  mixBlendMode = "overlay",
  className = "",
  style = {},
}) => {
  const id = useId();
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = `glass-filter-${safeId}`;
  const redGradId = `red-grad-${safeId}`;
  const blueGradId = `blue-grad-${safeId}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const feImageRef = useRef<SVGFEImageElement>(null);
  const redChannelRef = useRef<SVGFEDisplacementMapElement>(null);
  const greenChannelRef = useRef<SVGFEDisplacementMapElement>(null);
  const blueChannelRef = useRef<SVGFEDisplacementMapElement>(null);
  const gaussianBlurRef = useRef<SVGFEGaussianBlurElement>(null);
  const lastSize = useRef({ width: 0, height: 0 });
  const resizeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [supportsFilter, setSupportsFilter] = useState(false);
  const [inViewport, setInViewport] = useState(false);
  const [filterEligible, setFilterEligible] = useState(false);

  const generateDisplacementMap = () => {
    const rect = containerRef.current?.getBoundingClientRect();
    const actualWidth = rect?.width || 400;
    const actualHeight = rect?.height || 200;
    const edgeSize = Math.min(actualWidth, actualHeight) * (borderWidth * 0.5);

    const svgContent = `
      <svg viewBox="0 0 ${actualWidth} ${actualHeight}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${redGradId}" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="red"/>
          </linearGradient>
          <linearGradient id="${blueGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="blue"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" fill="black"></rect>
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" rx="${borderRadius}" fill="url(#${redGradId})" />
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" rx="${borderRadius}" fill="url(#${blueGradId})" style="mix-blend-mode: ${mixBlendMode}" />
        <rect x="${edgeSize}" y="${edgeSize}" width="${actualWidth - edgeSize * 2}" height="${actualHeight - edgeSize * 2}" rx="${borderRadius}" fill="hsl(0 0% ${brightness}% / ${opacity})" style="filter:blur(${blur}px) " />
      </svg>
    `;

    return `data:image/svg+xml,${encodeURIComponent(svgContent)}`;
  };

  const updateDisplacementMap = () => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const changedX = Math.abs(rect.width - lastSize.current.width) > 4;
    const changedY = Math.abs(rect.height - lastSize.current.height) > 4;
    if (!changedX && !changedY && feImageRef.current?.getAttribute("href")) return;
    lastSize.current = { width: rect.width, height: rect.height };
    feImageRef.current?.setAttribute("href", generateDisplacementMap());
  };

  // Feature detection: Chromium + small element + fine pointer.
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const rect = containerRef.current?.getBoundingClientRect();
    const area = (rect?.width || 0) * (rect?.height || 0);
    const smallEnough = area === 0 || area <= SVG_FILTER_MAX_AREA;

    setSupportsFilter(detectChromiumFilterSupport());
    setFilterEligible(!reduceMotion && !coarsePointer && smallEnough);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { rootMargin: "120px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!(supportsFilter && filterEligible && inViewport)) return;

    updateDisplacementMap();
    [
      { ref: redChannelRef, offset: redOffset },
      { ref: greenChannelRef, offset: greenOffset },
      { ref: blueChannelRef, offset: blueOffset },
    ].forEach(({ ref, offset }) => {
      if (ref.current) {
        ref.current.setAttribute("scale", (distortionScale + offset).toString());
        ref.current.setAttribute("xChannelSelector", xChannel);
        ref.current.setAttribute("yChannelSelector", yChannel);
      }
    });
    gaussianBlurRef.current?.setAttribute("stdDeviation", displace.toString());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    supportsFilter,
    filterEligible,
    inViewport,
    width,
    height,
    borderRadius,
    borderWidth,
    brightness,
    opacity,
    blur,
    displace,
    distortionScale,
    redOffset,
    greenOffset,
    blueOffset,
    xChannel,
    yChannel,
    mixBlendMode,
  ]);

  // Debounced resize observer; only regenerate when the size really changed.
  useEffect(() => {
    const node = containerRef.current;
    if (!node || !(supportsFilter && filterEligible && inViewport)) return;

    const onResize = () => {
      if (resizeTimer.current) clearTimeout(resizeTimer.current);
      resizeTimer.current = setTimeout(updateDisplacementMap, 150);
    };
    onResize();

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(node);
    return () => {
      if (resizeTimer.current) clearTimeout(resizeTimer.current);
      resizeObserver.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supportsFilter, filterEligible, inViewport, width, height]);

  const useSvgFilter = supportsFilter && filterEligible && inViewport;

  const containerStyle: React.CSSProperties = {
    ...style,
    ...(width ? { width: typeof width === "number" ? `${width}px` : width } : {}),
    ...(height ? { height: typeof height === "number" ? `${height}px` : height } : {}),
    borderRadius: `${borderRadius}px`,
    boxShadow: `
      inset 0 2px 1px 0px rgba(0, 0, 0, 0.7),
      inset 0 -2px 3px 1.5px rgba(0, 0, 0, 0.8),
      inset 0 7px 2px 1px rgba(255, 255, 255, 0.4),
      inset 0 15px 8px 4px rgba(0, 0, 0, 0.2),
      0px 4px 2px -3px rgba(255, 255, 255, 0),
      0px 4px 3px 1px rgba(0, 0, 0, 0),
      0px 8px 7px 5px rgba(0, 0, 0, 0)
    `,
    "--glass-frost": backgroundOpacity,
    "--glass-saturation": saturation,
    "--filter-id": `url(#${filterId})`,
  } as React.CSSProperties;

  return (
    <div
      ref={containerRef}
      className={`glass-surface ${
        useSvgFilter ? "glass-surface--svg" : "glass-surface--fallback"
      } ${className}`}
      style={containerStyle}
    >
      <svg className="glass-surface__filter" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter
            id={filterId}
            colorInterpolationFilters="sRGB"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
          >
            <feImage
              ref={feImageRef}
              x="0"
              y="0"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap ref={redChannelRef} in="SourceGraphic" in2="map" result="dispRed" />
            <feColorMatrix
              in="dispRed"
              type="matrix"
              values="1 0 0 0 0
                      0 0 0 0 0
                      0 0 0 0 0
                      0 0 0 1 0"
              result="red"
            />
            <feDisplacementMap ref={greenChannelRef} in="SourceGraphic" in2="map" result="dispGreen" />
            <feColorMatrix
              in="dispGreen"
              type="matrix"
              values="0 0 0 0 0
                      0 1 0 0 0
                      0 0 0 0 0
                      0 0 0 1 0"
              result="green"
            />
            <feDisplacementMap ref={blueChannelRef} in="SourceGraphic" in2="map" result="dispBlue" />
            <feColorMatrix
              in="dispBlue"
              type="matrix"
              values="0 0 0 0 0
                      0 0 0 0 0
                      0 0 1 0 0
                      0 0 0 1 0"
              result="blue"
            />
            <feBlend in="red" in2="green" mode="screen" result="rg" />
            <feBlend in="rg" in2="blue" mode="screen" result="output" />
            <feGaussianBlur ref={gaussianBlurRef} in="output" stdDeviation="0.7" />
          </filter>
        </defs>
      </svg>

      <div className="glass-surface__content">{children}</div>
    </div>
  );
};

export default memo(GlassBase);
