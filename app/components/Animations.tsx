"use client";

import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { animFromStart, animFromEnd, animLine, rotate, fullPage } from "./animtions";

gsap.registerPlugin(useGSAP);

type WrapperProps = {
  children: React.ReactNode;
  className?: string;
  trigger?: unknown;
};

const useScopedAnimation = (
  ref: React.RefObject<HTMLDivElement | null>,
  trigger: unknown,
  animation: (element: HTMLElement | null) => unknown
) => {
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      animation(ref.current);
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);
};

export const AnimFromStart = ({ children, className = "", trigger }: WrapperProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useScopedAnimation(ref, trigger, animFromStart);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

export const AnimFromEnd = ({ children, className = "", trigger }: WrapperProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useScopedAnimation(ref, trigger, animFromEnd);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

export const AnimLine = ({ children, className = "", trigger }: WrapperProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useScopedAnimation(ref, trigger, animLine);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

export const Rotate = ({ children, className = "", trigger }: WrapperProps & { trigger?: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      rotate(ref.current, trigger || false);
    }, ref);
    return () => ctx.revert();
  }, [trigger]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

export const FullPage = ({ children, className = "", trigger }: WrapperProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      fullPage(ref.current);
    }, ref);
    return () => ctx.revert();
  }, [trigger]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

export const Cards = ({ children, className = "" }: WrapperProps) => {
  return <div className={className}>{children}</div>;
};
