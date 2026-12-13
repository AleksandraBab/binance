import styles from './market-overview.module.css';
import type {
  ConnectionStatus,
  MarketTicker,
} from '@crypto-workspace/shared-types';

interface MarketOverviewProps {
  pair: string;
  ticker: MarketTicker | null;
  status: ConnectionStatus;
  error: string | null;
}

const formatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 });

export function MarketOverview({
  pair,
  ticker,
  status,
  error,
}: MarketOverviewProps) {
  const [base] = pair.split('/');
  const isLoading = !ticker && (status === 'connecting' || status === 'idle');
  const metrics = [
    {
      label: 'Last price',
      value: ticker && formatter.format(Number(ticker.lastPrice)),
    },
    {
      label: '24h change',
      value:
        ticker &&
        `${Number(ticker.priceChangePercent) > 0 ? '+' : ''}${
          ticker.priceChangePercent
        }%`,
    },
    {
      label: '24h high',
      value: ticker && formatter.format(Number(ticker.high)),
    },
    { label: '24h low', value: ticker && formatter.format(Number(ticker.low)) },
    {
      label: `24h volume (${base})`,
      value: ticker && formatter.format(Number(ticker.volume)),
    },
  ];
  const change = ticker ? Number(ticker.priceChangePercent) : 0;
  return (
    <section
      className={styles.overview}
      aria-label={`${pair} market overview`}
      aria-busy={isLoading}
    >
      <div className={styles.marketIdentity}>
        <div className={styles.marketIcon} aria-hidden="true">
          {pair.slice(0, 1)}
        </div>
        <div>
          <div className={styles.marketPair}>{pair}</div>
          <div className={styles.marketType}>Spot market</div>
          {error && (
            <div className={styles.error} role="status">
              {error} Retrying automatically.
            </div>
          )}
        </div>
      </div>
      <dl className={styles.metrics}>
        {metrics.map(({ label, value }) => (
          <div className={styles.metric} key={label}>
            <dt className={styles.metricLabel}>{label}</dt>
            <dd
              className={`${styles.metricValue} ${
                label === '24h change'
                  ? change > 0
                    ? styles.positive
                    : change < 0
                    ? styles.negative
                    : ''
                  : ''
              }`}
              aria-label={`${label}: ${
                value ?? (isLoading ? 'loading' : 'unavailable')
              }`}
            >
              {isLoading ? (
                <span className={styles.skeleton} aria-hidden="true" />
              ) : (
                value ?? '—'
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
