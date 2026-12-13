import { useState, useTransition } from 'react';
import { ErrorBoundary, Select } from '@crypto-workspace/ui';
import type { CandleInterval } from '@crypto-workspace/shared-types';
import {
  useBinanceConnection,
  useBinanceMarket,
  useBinanceOrderBook,
} from '@crypto-workspace/binance-data-access';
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
  const [selectedPair, setSelectedPair] = useState<Pair>(pair);
  const [interval, setInterval] = useState<CandleInterval>('1m');
  const [retry, setRetry] = useState(0);
  const [isPending, startTransition] = useTransition();
  const {
    status: connectionStatus,
    trades,
    error: tradeError,
    warning: tradeWarning,
  } = useBinanceConnection(pair, retry);
  const {
    status: marketStatus,
    candles,
    ticker,
    error: marketError,
  } = useBinanceMarket(pair, interval, retry);
  const {
    status: orderBookStatus,
    orderBook,
    error: orderBookError,
  } = useBinanceOrderBook(pair, retry);

  function changePair(nextPair: Pair) {
    setSelectedPair(nextPair);
    startTransition(() => setPair(nextPair));
  }

  return (
    <div className={styles.app}>
      <DashboardHeader status={connectionStatus} />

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
              value={selectedPair}
              onChange={changePair}
            />
          </div>
        </div>

        <div className={styles.notice} role="status">
          <span className={styles.noticeIcon} aria-hidden="true">
            i
          </span>
          <span>
            {isPending ? 'Switching trading pair. ' : ''}
            Trades: {connectionStatus}. Order book: {orderBookStatus}. Chart and
            ticker: {marketStatus}.
            {connectionStatus !== 'connected' ||
            orderBookStatus !== 'connected' ||
            marketStatus !== 'connected'
              ? ' Connections retry automatically.'
              : ' Market data is live.'}
          </span>
          <button
            className={styles.retryButton}
            type="button"
            onClick={() => setRetry((value) => value + 1)}
          >
            Reconnect
          </button>
        </div>

        <ErrorBoundary
          title="Market overview"
          key={`overview:${pair}:${retry}`}
        >
          <MarketOverview
            pair={pair}
            ticker={ticker}
            status={marketStatus}
            error={marketError}
          />
        </ErrorBoundary>

        <div className={styles.dashboardGrid}>
          <ErrorBoundary
            title="Price chart"
            key={`chart:${pair}:${interval}:${retry}`}
          >
            <PriceChart
              pair={pair}
              interval={interval}
              onIntervalChange={setInterval}
              candles={candles}
              status={marketStatus}
              error={marketError}
            />
          </ErrorBoundary>
          <ErrorBoundary title="Order book" key={`book:${pair}:${retry}`}>
            <OrderBook
              pair={pair}
              orderBook={orderBook}
              status={orderBookStatus}
              error={orderBookError}
            />
          </ErrorBoundary>
          <ErrorBoundary
            title="Recent trades"
            className={styles.fullWidth}
            key={`trades:${pair}:${retry}`}
          >
            <RecentTrades
              pair={pair}
              trades={trades}
              status={connectionStatus}
              error={tradeError}
              warning={tradeWarning}
            />
          </ErrorBoundary>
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
