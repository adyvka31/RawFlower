'use client';

import { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { seedDefaultStorefrontData } from '@/services/seedStorefront';
import styles from './AdminViews.module.css';

interface SeedStorefrontButtonProps {
  visible: boolean;
  onSynced: () => void | Promise<void>;
  onMessage?: (msg: string) => void;
}

export function SeedStorefrontButton({
  visible,
  onSynced,
  onMessage,
}: SeedStorefrontButtonProps) {
  const [isSyncing, setIsSyncing] = useState(false);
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

  if (!visible) return null;

  const handleClick = async () => {
    setIsSyncing(true);
    const res = await seedDefaultStorefrontData();
    if (res.totalInserted > 0) {
      onMessage?.(
        `Berhasil sinkron ${res.totalInserted} data default (${res.seededCollections.join(', ')}).`
      );
      window.dispatchEvent(new CustomEvent('rawflower:storefront-synced'));
      await onSynced();
    } else if (res.failedCollections.length > 0) {
      onMessage?.(
        `Gagal menyinkronkan: ${res.failedCollections
          .map((f) => f.name)
          .join(', ')}`
      );
    } else {
      onMessage?.('Data sudah tersedia di database.');
    }
    setIsSyncing(false);
  };

  return (
    <button
      type="button"
      className={styles.btnOutline}
      onClick={handleClick}
      disabled={isSyncing}
    >
      <RefreshCw size={15} />
      {isSyncing ? 'Menyinkronkan...' : 'Sync Data Storefront'}
    </button>
  );
}
