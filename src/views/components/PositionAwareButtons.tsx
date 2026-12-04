'use client';

import { useEffect } from 'react';

const BUTTON_SELECTOR =
  'button:not([role="tab"]), [data-pos-btn], a[class*="Btn"], a[class*="btn"]';

function updateCoords(el: HTMLElement, clientX: number, clientY: number) {
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--pos-x', `${clientX - rect.left}px`);
  el.style.setProperty('--pos-y', `${clientY - rect.top}px`);
}

/**
 * Single delegated pointer listener enabling position-aware radial hover
 * animations strictly on fine-pointer desktop devices (disabled on touchscreens).
 */
export function PositionAwareButtons() {
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    const handlePointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      const btn = target.closest<HTMLElement>(BUTTON_SELECTOR);
      if (!btn) return;
      updateCoords(btn, e.clientX, e.clientY);
    };

    document.addEventListener('pointerover', handlePointer, { passive: true });
    document.addEventListener('pointermove', handlePointer, { passive: true });

    return () => {
      document.removeEventListener('pointerover', handlePointer);
      document.removeEventListener('pointermove', handlePointer);
    };
  }, []);

  return null;
}
