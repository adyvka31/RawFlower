import Link from 'next/link';
import styles from './RoutePlaceholder.module.css';

interface RoutePlaceholderProps {
  title: string;
  route: string;
  flowchart: 'Storefront (Flowchart 1)' | 'Admin Dashboard (Flowchart 2)';
  description: string;
  sections: string[];
}

const QUICK_LINKS = [
  { href: '/', label: 'Landing' },
  { href: '/shop', label: 'Shop' },
  { href: '/custom-bouquet', label: 'Custom Bouquet' },
  { href: '/blog', label: 'Blog' },
  { href: '/cart', label: 'Cart' },
  { href: '/checkout', label: 'Checkout' },
  { href: '/auth/signin', label: 'Sign In' },
  { href: '/admin', label: 'Admin' },
];

export function RoutePlaceholder({
  title,
  route,
  flowchart,
  description,
  sections,
}: RoutePlaceholderProps) {
  return (
    <main className={styles.wrapper}>
      <section className={styles.card}>
        <p className={styles.eyebrow}>
          Raw Flower · {flowchart} · Ready for UI Design
        </p>
        <h1 className={styles.title}>{title}</h1>
        <span className={styles.routeBadge}>{route}</span>
        <p className={styles.description}>{description}</p>

        <ul className={styles.sectionList}>
          {sections.map((section) => (
            <li key={section} className={styles.sectionItem}>
              • {section}
            </li>
          ))}
        </ul>

        <nav className={styles.navGrid} aria-label="Scaffold route navigation">
          {QUICK_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={styles.navLink}>
              {link.label}
            </Link>
          ))}
        </nav>
      </section>
    </main>
  );
}
