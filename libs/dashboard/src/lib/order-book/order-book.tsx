import { EmptyState } from '@crypto-workspace/ui';
import { MarketCard } from '../market-card/market-card';
import { MarketTableHeading } from '../market-table-heading/market-table-heading';
import styles from './order-book.module.css';

interface OrderBookProps {
  pair: string;
}

export function OrderBook({ pair }: OrderBookProps) {
  const [base, quote] = pair.split('/');
  return (
    <MarketCard
      title="Order book"
      titleId="order-book-title"
      kicker="MARKET DEPTH"
      meta={pair}
      footer="ORDER BOOK"
      className={styles.orderBook}
    >
      <MarketTableHeading
        columns={[`Price (${quote})`, `Amount (${base})`, `Total (${quote})`]}
      />
      <div className={styles.body}>
        <EmptyState
          title="No orders yet"
          description="Bids and asks will appear when the order book is connected."
        />
      </div>
    </MarketCard>
  );
}
