import styles from './RouteSkeleton.module.css';

export function RouteSkeleton({ variant = 'grid' }: { variant?: 'grid' | 'studio' }) {
  const message =
    variant === 'studio'
      ? 'Menyiapkan Custom Bouquet Studio...'
      : 'Memuat koleksi Raw Flower...';

  return (
    <main className={styles.page} aria-busy="true" aria-live="polite">
      <div className={styles.topBarTrack} aria-hidden="true">
        <div className={styles.topBarFill} />
      </div>

      <div className={styles.statusCard}>
        <p className={styles.statusTitle}>Raw Flower</p>
        <div className={styles.statusBar} aria-hidden="true">
          <div className={styles.statusBarInner} />
        </div>
        <p className={styles.statusText}>{message}</p>
      </div>
    </main>
  );
}
