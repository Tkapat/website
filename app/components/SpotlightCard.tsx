"use client";

import { useRef } from "react";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  color?: string;
}

/** Cursor-following radial highlight (ReactBits SpotlightCard pattern). */
export default function SpotlightCard({
  children,
  className = "",
  color = "rgba(255, 174, 11, 0.18)",
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    node.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      className={`spotlight-card ${className}`}
      style={{ "--spot-color": color } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
