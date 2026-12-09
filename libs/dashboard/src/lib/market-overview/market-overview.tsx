import styles from './market-overview.module.css';

interface MarketOverviewProps {
  pair: string;
}

const metrics = [
  'Last price',
  '24h change',
  '24h high',
  '24h low',
  '24h volume',
];

export function MarketOverview({ pair }: MarketOverviewProps) {
  return (
    <section className={styles.overview} aria-label={`${pair} market overview`}>
      <div className={styles.marketIdentity}>
        <div className={styles.marketIcon} aria-hidden="true">
          {pair.slice(0, 1)}
        </div>
        <div>
          <div className={styles.marketPair}>{pair}</div>
          <div className={styles.marketType}>Spot market</div>
        </div>
      </div>
      <dl className={styles.metrics}>
        {metrics.map((metric) => (
          <div className={styles.metric} key={metric}>
            <dt className={styles.metricLabel}>{metric}</dt>
            <dd
              className={styles.metricValue}
              aria-label={`${metric}: unavailable`}
            >
              —
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
