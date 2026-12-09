import { useState } from 'react';
import { Select } from '@crypto-workspace/ui';
import { DashboardHeader } from '../dashboard-header/dashboard-header';
import { MarketOverview } from '../market-overview/market-overview';
import { PriceChart } from '../price-chart/price-chart';
import { OrderBook } from '../order-book/order-book';
import { RecentTrades } from '../recent-trades/recent-trades';
import styles from './dashboard.module.css';

const pairs = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT'] as const;
type Pair = (typeof pairs)[number];
const pairOptions = pairs.map((pair) => ({ value: pair, label: pair }));

export function Dashboard() {
  const [pair, setPair] = useState<Pair>('BTC/USDT');

  return (
    <div className={styles.app}>
      <DashboardHeader />

      <main className={styles.main}>
        <div className={styles.pageHeading}>
          <div>
            <div className={styles.eyebrow}>
              MARKET OVERVIEW <span className={styles.eyebrowDivider}>/</span>{' '}
              SPOT
            </div>
            <h1 className={styles.pageTitle}>Trading dashboard</h1>
            <p className={styles.pageDescription}>
              A closer look at the market, in real time.
            </p>
          </div>
          <div className={styles.pairSelector}>
            <Select
              label="TRADING PAIR"
              options={pairOptions}
              value={pair}
              onChange={setPair}
            />
          </div>
        </div>

        <div className={styles.notice} role="status">
          <span className={styles.noticeIcon} aria-hidden="true">
            i
          </span>
          <span>
            Market data is not connected yet. Select a pair to preview the
            dashboard layout.
          </span>
        </div>

        <MarketOverview pair={pair} />

        <div className={styles.dashboardGrid}>
          <PriceChart pair={pair} />
          <OrderBook pair={pair} />
          <RecentTrades pair={pair} />
        </div>

        <footer className={styles.footer}>
          <span>
            CRYPTO PULSE <span className={styles.footerDivider}>/</span> MARKET
            TERMINAL
          </span>
          <span>Built for a clearer view of the market.</span>
        </footer>
      </main>
    </div>
  );
}
