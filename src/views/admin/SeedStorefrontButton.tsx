'use client';

import { useEffect, useRef } from 'react';

interface SeedStorefrontButtonProps {
  visible?: boolean;
  onSynced: () => void | Promise<void>;
  onMessage?: (msg: string) => void;
}

/**
 * Passive listener that reloads page data silently when background auto-sync completes.
 */
export function SeedStorefrontButton({ onSynced }: SeedStorefrontButtonProps) {
  const onSyncedRef = useRef(onSynced);
  onSyncedRef.current = onSynced;

  useEffect(() => {
    const handleSynced = () => {
      void onSyncedRef.current();
    };
    window.addEventListener('rawflower:storefront-synced', handleSynced);
    return () => {
      window.removeEventListener('rawflower:storefront-synced', handleSynced);
    };
  }, []);

  return null;
}
