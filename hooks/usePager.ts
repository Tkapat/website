import { useCallback, useEffect, useRef, useState } from "react";

interface PagerOptions {
  lockMs?: number;
  enabled?: boolean;
}

/**
 * Full-screen wheel / touch / keyboard pager.
 *
 * Listeners are bound once (not on every index change) and the lock is ref-based,
 * so fast wheel events cannot skip several sections.
 */
export function usePager(length: number, { lockMs = 1000, enabled = true }: PagerOptions = {}) {
  const [index, setIndex] = useState(0);
  const locked = useRef(false);
  const touchY = useRef<number | null>(null);
  const indexRef = useRef(0);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (locked.current) return;
      const next = indexRef.current + dir;
      if (next < 0 || next > length - 1) return;
      locked.current = true;
      setIndex(next);
      setTimeout(() => {
        locked.current = false;
      }, lockMs);
    },
    [length, lockMs]
  );

  const jump = useCallback(
    (next: number) => {
      if (next < 0 || next > length - 1) return;
      setIndex(next);
    },
    [length]
  );

  useEffect(() => {
    if (!enabled) return;

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 50) return;
      go(event.deltaY > 0 ? 1 : -1);
    };

    const onTouchStart = (event: TouchEvent) => {
      touchY.current = event.touches[0].clientY;
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (touchY.current == null) return;
      const diff = touchY.current - event.changedTouches[0].clientY;
      if (Math.abs(diff) > 60) go(diff > 0 ? 1 : -1);
      touchY.current = null;
    };

    const onKey = (event: KeyboardEvent) => {
      if (["ArrowDown", "PageDown"].includes(event.key)) {
        event.preventDefault();
        go(1);
      }
      if (["ArrowUp", "PageUp"].includes(event.key)) {
        event.preventDefault();
        go(-1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [enabled, go]);

  return { index, setIndex: jump, go };
}
