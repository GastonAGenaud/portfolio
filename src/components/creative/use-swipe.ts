import { type TouchEvent, useRef } from 'react';

const MIN_DISTANCE = 40;

/** Touch handlers that call `onSwipe(1)` for a swipe left (next) and `-1` for right. */
export const useSwipe = (onSwipe: (dir: 1 | -1) => void) => {
  const start = useRef<{ x: number; y: number } | null>(null);

  return {
    onTouchStart: (e: TouchEvent) => {
      const t = e.touches[0];
      start.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd: (e: TouchEvent) => {
      const from = start.current;
      start.current = null;
      if (!from) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - from.x;
      const dy = t.clientY - from.y;
      // Mostly horizontal, so scrolling the page never changes the photo.
      if (Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5)
        return;
      onSwipe(dx < 0 ? 1 : -1);
    },
  };
};
