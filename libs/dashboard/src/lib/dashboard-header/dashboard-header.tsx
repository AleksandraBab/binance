import { StatusBadge } from '@crypto-workspace/ui';
import styles from './dashboard-header.module.css';

export function DashboardHeader() {
  return (
    <header className={styles.topbar}>
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden="true">
          ✦
        </span>
        <div>
          <div className={styles.brandName}>
            crypto<span className={styles.brandAccent}>pulse</span>
          </div>
          <div className={styles.brandCaption}>MARKET TERMINAL</div>
        </div>
      </div>
      <div className={styles.headerRight}>
        <span className={styles.networkLabel}>BINANCE SPOT</span>
        <StatusBadge status="idle" />
      </div>
    </header>
  );
}
