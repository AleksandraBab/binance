import { StatusBadge } from '@crypto-workspace/ui';
import type { ConnectionStatus } from '@crypto-workspace/shared-types';
import styles from './dashboard-header.module.css';

interface DashboardHeaderProps {
  status: ConnectionStatus;
}

export function DashboardHeader({ status }: DashboardHeaderProps) {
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
        <span className={styles.networkLabel}>BINANCE SPOT · TRADES</span>
        <StatusBadge status={status} />
      </div>
    </header>
  );
}
