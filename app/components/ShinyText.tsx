"use client";

interface ShinyTextProps {
  children: React.ReactNode;
  className?: string;
  speed?: number;
  disabled?: boolean;
}

/** Sweeping highlight across a short label (ReactBits ShinyText pattern). */
export default function ShinyText({
  children,
  className = "",
  speed = 5,
  disabled = false,
}: ShinyTextProps) {
  return (
    <span
      className={`shiny-text ${disabled ? "" : "shiny-text--animate"} ${className}`}
      style={{ "--shiny-speed": `${speed}s` } as React.CSSProperties}
    >
      {children}
    </span>
  );
}
