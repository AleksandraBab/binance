import { EmptyState } from '@crypto-workspace/ui';
import { MarketCard } from '../market-card/market-card';
import { MarketTableHeading } from '../market-table-heading/market-table-heading';
import styles from './recent-trades.module.css';

interface RecentTradesProps {
  pair: string;
}

export function RecentTrades({ pair }: RecentTradesProps) {
  const [base, quote] = pair.split('/');
  return (
    <MarketCard
      title="Recent trades"
      titleId="trades-title"
      kicker="LIVE ACTIVITY"
      meta={pair}
      footer="TRADE FEED"
      className={styles.trades}
    >
      <MarketTableHeading
        columns={[`Price (${quote})`, `Amount (${base})`, 'Time']}
      />
      <div className={styles.body}>
        <EmptyState
          title="No trades to show"
          description="Recent trades will appear here once the feed is connected."
        />
      </div>
    </MarketCard>
  );
}
