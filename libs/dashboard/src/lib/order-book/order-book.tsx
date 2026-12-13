import type {
  ConnectionStatus,
  OrderBook as OrderBookData,
} from '@crypto-workspace/shared-types';
import { EmptyState, LoadingState } from '@crypto-workspace/ui';
import { MarketCard } from '../market-card/market-card';
import styles from './order-book.module.css';

interface OrderBookProps {
  pair: string;
  orderBook: OrderBookData | null;
  status: ConnectionStatus;
  error: string | null;
}

function formatDecimal(value: string): string {
  return value.includes('.')
    ? value.replace(/0+$/, '').replace(/\.$/, '')
    : value;
}

export function OrderBook({ pair, orderBook, status, error }: OrderBookProps) {
  const [base, quote] = pair.split('/');
  const footerStatus =
    status === 'connected' && orderBook
      ? 'LIVE'
      : status === 'connecting'
      ? 'SYNCING'
      : status === 'error'
      ? 'ERROR'
      : 'AWAITING CONNECTION';

  return (
    <MarketCard
      title="Order book"
      titleId="order-book-title"
      kicker="MARKET DEPTH"
      meta={pair}
      footer="ORDER BOOK"
      footerStatus={footerStatus}
      className={styles.orderBook}
    >
      <div className={styles.heading}>
        <span>Price ({quote})</span>
        <span className={styles.alignRight}>Amount ({base})</span>
        <span className={styles.alignRight}>Total ({quote})</span>
      </div>
      {!orderBook ||
      (orderBook.asks.length === 0 && orderBook.bids.length === 0) ? (
        <div className={styles.body}>
          {status === 'connecting' || status === 'idle' ? (
            <LoadingState
              title="Loading order book"
              description={
                error
                  ? `${error} Retrying automatically.`
                  : 'Synchronizing snapshot and depth updates.'
              }
            />
          ) : (
            <EmptyState
              title={
                status === 'connected'
                  ? 'No orders yet'
                  : 'Order book unavailable'
              }
              description={error ?? 'Waiting for Binance depth data.'}
            />
          )}
        </div>
      ) : (
        <div
          className={styles.book}
          role="table"
          aria-label={`${pair} live order book`}
        >
          <div className={styles.asks} role="rowgroup" aria-label="Sell orders">
            {[...orderBook.asks].reverse().map((level) => (
              <div className={styles.row} role="row" key={`ask-${level.price}`}>
                <span
                  className={`${styles.value} ${styles.ask}`}
                  role="cell"
                  title={level.price}
                >
                  {formatDecimal(level.price)}
                </span>
                <span
                  className={`${styles.value} ${styles.alignRight}`}
                  role="cell"
                  title={level.quantity}
                >
                  {formatDecimal(level.quantity)}
                </span>
                <span
                  className={`${styles.value} ${styles.alignRight} ${styles.secondary}`}
                  role="cell"
                  title={level.total}
                >
                  {formatDecimal(level.total)}
                </span>
              </div>
            ))}
          </div>
          <div className={styles.spread}>
            <span>
              {orderBook.asks[0] && orderBook.bids[0]
                ? `Spread ${formatDecimal(
                    (
                      Number(orderBook.asks[0].price) -
                      Number(orderBook.bids[0].price)
                    ).toFixed(8)
                  )}`
                : 'Spread unavailable'}
            </span>
          </div>
          <div className={styles.bids} role="rowgroup" aria-label="Buy orders">
            {orderBook.bids.map((level) => (
              <div className={styles.row} role="row" key={`bid-${level.price}`}>
                <span
                  className={`${styles.value} ${styles.bid}`}
                  role="cell"
                  title={level.price}
                >
                  {formatDecimal(level.price)}
                </span>
                <span
                  className={`${styles.value} ${styles.alignRight}`}
                  role="cell"
                  title={level.quantity}
                >
                  {formatDecimal(level.quantity)}
                </span>
                <span
                  className={`${styles.value} ${styles.alignRight} ${styles.secondary}`}
                  role="cell"
                  title={level.total}
                >
                  {formatDecimal(level.total)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </MarketCard>
  );
}
