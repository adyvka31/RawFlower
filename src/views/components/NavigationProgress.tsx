'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import styles from './NavigationProgress.module.css';

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);
  const hideRef = useRef<number | null>(null);

  const routeKey = `${pathname}?${searchParams.toString()}`;

  useEffect(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (!visible) return;

    setProgress(1);
    hideRef.current = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 240);

    return () => {
      if (hideRef.current) window.clearTimeout(hideRef.current);
    };
    // Complete bar whenever route/query updates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey]);

  useEffect(() => {
    const startProgress = () => {
      if (hideRef.current) window.clearTimeout(hideRef.current);
      if (timerRef.current) window.clearInterval(timerRef.current);

      setVisible(true);
      setProgress(0.22);

      timerRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 0.88) return prev;
          return prev + (0.9 - prev) * 0.25;
        });
      }, 180);
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor = (e.target as HTMLElement | null)?.closest('a[href]');
      if (!anchor) return;
      if (anchor.getAttribute('target') === '_blank' || anchor.hasAttribute('download')) {
        return;
      }

      const href = anchor.getAttribute('href') ?? '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }

      try {
        const nextUrl = new URL(href, window.location.origin);
        if (nextUrl.origin !== window.location.origin) return;
        const currentUrl = new URL(window.location.href);
        if (
          nextUrl.pathname === currentUrl.pathname &&
          nextUrl.search === currentUrl.search
        ) {
          return;
        }
        startProgress();
      } catch {
        // Ignore malformed links
      }
    };

    document.addEventListener('click', handleClick);
    return () => {
      document.removeEventListener('click', handleClick);
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (hideRef.current) window.clearTimeout(hideRef.current);
    };
  }, []);

  return (
    <div
      className={`${styles.track} ${visible ? styles.trackVisible : ''}`}
      aria-hidden="true"
    >
      <div
        className={styles.fill}
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
