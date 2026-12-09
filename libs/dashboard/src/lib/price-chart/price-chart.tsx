import { EmptyState } from '@crypto-workspace/ui';
import { MarketCard } from '../market-card/market-card';
import styles from './price-chart.module.css';

interface PriceChartProps {
  pair: string;
}

export function PriceChart({ pair }: PriceChartProps) {
  return (
    <MarketCard
      title="Price chart"
      titleId="chart-title"
      kicker="PRICE ACTION"
      meta={
        <>
          {pair} <span className={styles.metaSeparator}>/</span> SPOT
        </>
      }
      footer="PRICE HISTORY"
      className={styles.chart}
    >
      <div className={styles.chartCanvas}>
        <EmptyState
          title="Chart data is not available"
          description="Price history will appear here once market data is connected."
        />
      </div>
    </MarketCard>
  );
}
