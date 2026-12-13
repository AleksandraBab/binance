import { useEffect, useRef } from 'react';
import Highcharts from 'highcharts/highstock';
import 'highcharts/modules/accessibility';
import type {
  Candle,
  CandleInterval,
  ConnectionStatus,
} from '@crypto-workspace/shared-types';
import { EmptyState, LoadingState, Select } from '@crypto-workspace/ui';
import { MarketCard } from '../market-card/market-card';
import styles from './price-chart.module.css';

interface PriceChartProps {
  pair: string;
  interval: CandleInterval;
  onIntervalChange: (interval: CandleInterval) => void;
  candles: Candle[];
  status: ConnectionStatus;
  error: string | null;
}

interface CandleChartProps {
  pair: string;
  interval: CandleInterval;
  candles: Candle[];
}

const intervals: CandleInterval[] = ['1m', '5m', '15m', '1h', '4h', '1d'];
const intervalOptions = intervals.map((value) => ({ value, label: value }));

function CandleChart({ pair, interval, candles }: CandleChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<Highcharts.Chart | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = Highcharts.stockChart(containerRef.current, {
      chart: { backgroundColor: 'transparent', animation: false },
      title: {
        text: `${pair} price history`,
        style: { color: 'var(--color-text-secondary)' },
      },
      accessibility: { description: `${pair} ${interval} candlestick chart.` },
      rangeSelector: { enabled: false },
      navigator: { enabled: false },
      scrollbar: { enabled: false },
      xAxis: {
        gridLineColor: 'var(--color-grid)',
        labels: { style: { color: 'var(--color-text-secondary)' } },
      },
      yAxis: {
        gridLineColor: 'var(--color-grid)',
        labels: { style: { color: 'var(--color-text-secondary)' } },
      },
      tooltip: { split: false },
      series: [
        {
          type: 'candlestick',
          name: pair,
          data: [],
          color: 'var(--color-error)',
          lineColor: 'var(--color-error)',
          upColor: 'var(--color-success)',
          upLineColor: 'var(--color-success)',
          dataGrouping: { enabled: false },
        },
      ],
    });
    chartRef.current = chart;
    return () => {
      chartRef.current = null;
      chart.destroy();
    };
  }, [pair, interval]);

  useEffect(() => {
    const series = chartRef.current?.series[0];
    if (!series || candles.length === 0) return;
    const last = candles[candles.length - 1];
    const point = series.points[series.points.length - 1];
    const values = [last.time, last.open, last.high, last.low, last.close];
    if (
      point &&
      point.x === last.time &&
      series.data.length === candles.length
    ) {
      point.update(values, true, false);
    } else if (
      point &&
      point.x < last.time &&
      candles.length >= series.data.length &&
      candles[candles.length - 2]?.time === point.x
    ) {
      series.addPoint(
        values,
        true,
        series.data.length >= candles.length,
        false
      );
    } else {
      series.setData(
        candles.map(({ time, open, high, low, close }) => [
          time,
          open,
          high,
          low,
          close,
        ]),
        true,
        false,
        false
      );
    }
  }, [candles, pair, interval]);

  return <div ref={containerRef} className={styles.chartContainer} />;
}

export function PriceChart({
  pair,
  interval,
  onIntervalChange,
  candles,
  status,
  error,
}: PriceChartProps) {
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
      footer="PRICE HISTORY · UTC"
      footerStatus={
        status === 'connected' && candles.length
          ? 'LIVE'
          : status === 'error'
          ? 'RECONNECTING'
          : 'LOADING'
      }
      className={styles.chart}
    >
      <div className={styles.controls}>
        <Select
          label="INTERVAL"
          options={intervalOptions}
          value={interval}
          onChange={onIntervalChange}
        />
      </div>
      <div className={styles.chartCanvas}>
        {candles.length > 0 && status === 'connected' ? (
          <CandleChart pair={pair} interval={interval} candles={candles} />
        ) : status === 'connecting' || status === 'idle' ? (
          <LoadingState
            title="Loading price history"
            description={
              error
                ? `${error} Retrying automatically.`
                : 'Connecting to Binance and loading candles.'
            }
          />
        ) : (
          <EmptyState
            title="Chart unavailable"
            description={error ?? 'Waiting for Binance market data.'}
          />
        )}
      </div>
    </MarketCard>
  );
}
