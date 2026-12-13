import type { ReactNode } from 'react';
import { Card } from '@crypto-workspace/ui';
import styles from './market-card.module.css';

interface MarketCardProps {
  title: string;
  titleId: string;
  kicker: string;
  meta: ReactNode;
  footer: string;
  footerStatus?: string;
  className?: string;
  children: ReactNode;
}

export function MarketCard({
  title,
  titleId,
  kicker,
  meta,
  footer,
  footerStatus = 'AWAITING DATA',
  className,
  children,
}: MarketCardProps) {
  return (
    <Card
      className={`${styles.card} ${className ?? ''}`}
      aria-labelledby={titleId}
    >
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>{kicker}</div>
          <h2 className={styles.title} id={titleId}>
            {title}
          </h2>
        </div>
        <span className={styles.meta}>{meta}</span>
      </div>
      {children}
      <div className={styles.footer}>
        <span>{footer}</span>
        <span>{footerStatus}</span>
      </div>
    </Card>
  );
}
