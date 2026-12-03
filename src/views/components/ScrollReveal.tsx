'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import styles from './ScrollReveal.module.css';

type RevealCallback = () => void;

const listeners = new WeakMap<Element, RevealCallback>();
let sharedObserver: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = listeners.get(entry.target);
            if (cb) {
              cb();
              listeners.delete(entry.target);
            }
            sharedObserver?.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -32px 0px',
      }
    );
  }
  return sharedObserver;
}

interface ScrollRevealProps {
  children: ReactNode;
  staggerIndex?: number;
  className?: string;
  style?: CSSProperties;
}

export function ScrollReveal({
  children,
  staggerIndex = 0,
  className = '',
  style,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reveal = () => {
      el.setAttribute('data-revealed', 'true');
    };

    const observer = getObserver();
    if (!observer) {
      reveal();
      return;
    }

    const rect = el.getBoundingClientRect();
    let raf1 = 0;
    let raf2 = 0;
    if (rect.top < window.innerHeight * 0.96) {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(reveal);
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    listeners.set(el, reveal);
    observer.observe(el);

    return () => {
      listeners.delete(el);
      observer.unobserve(el);
    };
  }, []);

  const delayMs = Math.min(Math.max(staggerIndex, 0), 6) * 105;

  return (
    <div
      ref={ref}
      className={`${styles.reveal} ${className}`}
      style={
        {
          '--reveal-delay': `${delayMs}ms`,
          ...style,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
