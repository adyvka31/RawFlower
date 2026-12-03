import styles from './RouteSkeleton.module.css';

export function RouteSkeleton({ variant = 'grid' }: { variant?: 'grid' | 'studio' }) {
  return (
    <main className={styles.page} aria-busy="true" aria-label="Loading page">
      <div className="container">
        <div className={`${styles.bar} ${styles.heroBlock}`} />
        <div className={styles.headerRow}>
          <div className={`${styles.bar} ${styles.titleBar}`} />
          <div className={`${styles.bar} ${styles.chipBar}`} />
        </div>
        {variant === 'grid' && (
          <div className={styles.grid}>
            <div className={`${styles.bar} ${styles.card}`} />
            <div className={`${styles.bar} ${styles.card}`} />
            <div className={`${styles.bar} ${styles.card}`} />
          </div>
        )}
      </div>
    </main>
  );
}
