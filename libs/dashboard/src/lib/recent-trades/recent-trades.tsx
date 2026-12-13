import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { ConnectionStatus, Trade } from '@crypto-workspace/shared-types';
import { EmptyState, LoadingState } from '@crypto-workspace/ui';
import { MarketCard } from '../market-card/market-card';
import { MarketTableHeading } from '../market-table-heading/market-table-heading';
import styles from './recent-trades.module.css';

interface RecentTradesProps {
  pair: string;
  trades: Trade[];
  status: ConnectionStatus;
  error: string | null;
  warning: string | null;
}

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

function formatDecimal(value: string): string {
  return value.includes('.')
    ? value.replace(/0+$/, '').replace(/\.$/, '')
    : value;
}

export function RecentTrades({
  pair,
  trades,
  status,
  error,
  warning,
}: RecentTradesProps) {
  const [base, quote] = pair.split('/');
  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: trades.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 34,
    getItemKey: (index) => trades[index].id,
    overscan: 6,
  });
  const footerStatus =
    status === 'connected'
      ? trades.length > 0
        ? 'LIVE'
        : 'AWAITING TRADES'
      : trades.length > 0
      ? 'PAUSED · RECONNECTING'
      : 'AWAITING CONNECTION';

  return (
    <MarketCard
      title="Recent trades"
      titleId="trades-title"
      kicker="LIVE ACTIVITY"
      meta={pair}
      footer="TRADE FEED"
      footerStatus={footerStatus}
      className={styles.trades}
    >
      <MarketTableHeading
        columns={[`Price (${quote})`, `Amount (${base})`, 'Time']}
      />
      {error && (
        <div className={styles.warning} role="status">
          {error} Retrying automatically.
        </div>
      )}
      {warning && (
        <div className={styles.warning} role="status">
          {warning}
        </div>
      )}
      {trades.length === 0 ? (
        <div className={styles.body}>
          {status === 'connecting' || status === 'idle' ? (
            <LoadingState
              title="Loading trades"
              description="Connecting to the Binance trade feed."
            />
          ) : (
            <EmptyState
              title={
                status === 'connected'
                  ? 'No trades to show'
                  : 'Trade feed unavailable'
              }
              description={
                status === 'connected'
                  ? 'Waiting for new trades on the selected pair.'
                  : 'The trade feed will reconnect automatically.'
              }
            />
          )}
        </div>
      ) : (
        <div
          className={styles.viewport}
          ref={scrollRef}
          role="region"
          aria-label={`${pair} recent trades`}
          tabIndex={0}
        >
          <div
            className={styles.virtualSpace}
            style={{ height: virtualizer.getTotalSize() }}
            role="list"
            aria-label="Recent trades, newest first"
          >
            {virtualizer.getVirtualItems().map((item) => {
              const trade = trades[item.index];
              return (
                <div
                  className={styles.row}
                  key={item.key}
                  style={{ transform: `translateY(${item.start}px)` }}
                  role="listitem"
                  aria-label={`${
                    trade.side === 'buy' ? 'Buyer' : 'Seller'
                  } initiated, price ${trade.price} ${quote}, amount ${
                    trade.quantity
                  } ${base}, time ${timeFormatter.format(trade.time)}`}
                >
                  <span
                    className={`${styles.value} ${
                      trade.side === 'buy' ? styles.buy : styles.sell
                    }`}
                    title={trade.price}
                  >
                    {formatDecimal(trade.price)}
                  </span>
                  <span
                    className={`${styles.value} ${styles.alignRight}`}
                    title={trade.quantity}
                  >
                    {formatDecimal(trade.quantity)}
                  </span>
                  <time
                    className={styles.alignRight}
                    dateTime={new Date(trade.time).toISOString()}
                  >
                    {timeFormatter.format(trade.time)}
                  </time>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div className={styles.legend}>
        Price color indicates taker side:{' '}
        <span className={styles.buy}>buy</span> /{' '}
        <span className={styles.sell}>sell</span>. Time shown in your local
        timezone.
      </div>
    </MarketCard>
  );
}
