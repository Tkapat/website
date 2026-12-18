"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny shared store for the active home section (0 = Computer, 1 = Space,
 * 2 = Sketch). The global WebGL background and the home pager both read it so
 * the chrome tint and the page ink can morph together.
 */
let current = 0;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function setHomeSection(index: number) {
  if (index === current) return;
  current = index;
  listeners.forEach((listener) => listener());
}

export function useHomeSection() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => 0
  );
}
