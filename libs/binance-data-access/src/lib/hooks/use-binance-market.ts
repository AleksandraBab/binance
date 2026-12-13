import { useEffect, useState } from 'react';
import type {
  Candle,
  CandleInterval,
  ConnectionStatus,
  MarketTicker,
} from '@crypto-workspace/shared-types';
import { createUpdateWatchdog } from '../utils/update-watchdog';

interface MarketState {
  key: string;
  status: ConnectionStatus;
  candles: Candle[];
  ticker: MarketTicker | null;
  error: string | null;
}

interface BinanceMarket {
  status: ConnectionStatus;
  candles: Candle[];
  ticker: MarketTicker | null;
  error: string | null;
}

const LIMIT = 300;
const decimal = /^(?:\d+)(?:\.\d+)?$/;
const signedDecimal = /^-?(?:\d+)(?:\.\d+)?$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function candleFromValues(values: unknown[]): Candle | null {
  const [time, open, high, low, close] = values;
  if (
    !Number.isSafeInteger(time) ||
    typeof time !== 'number' ||
    time < 0 ||
    ![open, high, low, close].every(
      (value) =>
        typeof value === 'string' &&
        decimal.test(value) &&
        Number.isFinite(Number(value)) &&
        Number(value) > 0
    )
  ) {
    return null;
  }
  const candle = {
    time,
    open: Number(open),
    high: Number(high),
    low: Number(low),
    close: Number(close),
  };
  return candle.low <= Math.min(candle.open, candle.close) &&
    candle.high >= Math.max(candle.open, candle.close) &&
    candle.high >= candle.low
    ? candle
    : null;
}

function tickerFromMessage(
  message: Record<string, unknown>
): MarketTicker | null {
  const { c, P, h, l, v } = message;
  if (
    typeof c !== 'string' ||
    typeof P !== 'string' ||
    typeof h !== 'string' ||
    typeof l !== 'string' ||
    typeof v !== 'string' ||
    ![c, h, l, v].every(
      (value) => decimal.test(value) && Number.isFinite(Number(value))
    ) ||
    !signedDecimal.test(P) ||
    !Number.isFinite(Number(P))
  )
    return null;
  return { lastPrice: c, priceChangePercent: P, high: h, low: l, volume: v };
}

export function useBinanceMarket(
  pair: string,
  interval: CandleInterval,
  retry: number
): BinanceMarket {
  const key = `${pair}:${interval}:${retry}`;
  const [state, setState] = useState<MarketState>({
    key,
    status: 'connecting',
    candles: [],
    ticker: null,
    error: null,
  });

  useEffect(() => {
    let disposed = false;
    let socket: WebSocket | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let stableTimer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    let attempts = 0;
    const candleWatchdog = createUpdateWatchdog(() =>
      failActive?.('No candle updates for 60 seconds. Reconnecting.')
    );
    const tickerWatchdog = createUpdateWatchdog(() =>
      failActive?.('No ticker updates for 60 seconds. Reconnecting.')
    );
    let failActive: ((message: string) => void) | undefined;
    const symbol = pair.replace('/', '').toUpperCase();
    const streamSymbol = symbol.toLowerCase();

    function connect() {
      if (disposed) return;
      let active = true;
      let snapshotReady = false;
      let tickerReady = false;
      const pending = new Map<number, Candle>();
      controller = new AbortController();
      const currentController = controller;
      setState((current) => ({
        key,
        status: 'connecting',
        candles: [],
        ticker: null,
        error: current.key === key ? current.error : null,
      }));

      function fail(message: string) {
        if (!active || disposed) return;
        active = false;
        currentController.abort();
        clearTimeout(timeout);
        clearTimeout(stableTimer);
        candleWatchdog.stop();
        tickerWatchdog.stop();
        failActive = undefined;
        if (socket) {
          socket.onclose = null;
          socket.close();
        }
        console.error(message);
        setState({
          key,
          status: 'error',
          candles: [],
          ticker: null,
          error: message,
        });
        const delay = Math.round(
          Math.min(30_000, 1000 * 2 ** Math.min(attempts++, 5)) *
            (0.8 + Math.random() * 0.2)
        );
        retryTimer = setTimeout(connect, delay);
      }

      failActive = fail;
      try {
        socket = new WebSocket(
          `wss://stream.binance.com:443/stream?streams=${streamSymbol}@kline_${interval}/${streamSymbol}@ticker`
        );
      } catch (error) {
        fail(`Unable to open market stream: ${String(error)}`);
        return;
      }
      const currentSocket = socket;
      timeout = setTimeout(() => fail('Market connection timed out.'), 10_000);
      currentSocket.onopen = () => {
        if (!active || disposed) return;
        clearTimeout(timeout);
        candleWatchdog.reset();
        tickerWatchdog.reset();
        timeout = setTimeout(
          () => fail('Market data request timed out.'),
          15_000
        );
        void (async () => {
          try {
            const response = await fetch(
              `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(
                symbol
              )}&interval=${interval}&limit=${LIMIT}`,
              { signal: currentController.signal }
            );
            if (!response.ok)
              throw new Error(
                `Candle history request failed (${response.status}).`
              );
            const value: unknown = await response.json();
            if (!Array.isArray(value) || value.length === 0)
              throw new Error('Empty or invalid candle history.');
            const candles = value.map((row: unknown) =>
              Array.isArray(row) ? candleFromValues(row) : null
            );
            if (candles.some((candle) => candle === null))
              throw new Error('Invalid candle history.');
            const merged = new Map<number, Candle>();
            for (const candle of candles) {
              if (candle) merged.set(candle.time, candle);
            }
            for (const candle of pending.values())
              merged.set(candle.time, candle);
            if (!active || disposed) return;
            snapshotReady = true;
            if (tickerReady) clearTimeout(timeout);
            pending.clear();
            stableTimer = setTimeout(() => {
              attempts = 0;
            }, 30_000);
            setState((current) =>
              current.key === key
                ? {
                    ...current,
                    status: 'connected',
                    error: tickerReady ? null : current.error,
                    candles: [...merged.values()]
                      .sort((a, b) => a.time - b.time)
                      .slice(-LIMIT),
                  }
                : current
            );
          } catch (error) {
            if (active && !disposed)
              fail(
                error instanceof Error
                  ? error.message
                  : 'Unable to load candle history.'
              );
          }
        })();
      };
      currentSocket.onmessage = (event: MessageEvent<unknown>) => {
        if (!active || disposed) return;

        if (typeof event.data !== 'string') {
          console.warn('Invalid market stream message; skipping update.');
          return;
        }

        let envelope: unknown;
        try {
          envelope = JSON.parse(event.data);
        } catch {
          console.warn('Unable to parse market stream update; skipping update.');
          return;
        }

        if (!isRecord(envelope) || !isRecord(envelope['data'])) {
          console.warn('Invalid market stream envelope; skipping update.');
          return;
        }

        const data = envelope['data'];
        if (data['e'] === 'serverShutdown') {
          fail('Binance is restarting the market stream.');
          return;
        }
        if (data['s'] !== symbol) {
          console.warn('Unexpected market symbol; skipping update.');
          return;
        }

        if (data['e'] === 'kline') {
          if (
            !isRecord(data['k']) ||
            data['k']['i'] !== interval ||
            data['k']['s'] !== symbol
          ) {
            console.warn('Invalid candle update; skipping update.');
            return;
          }

          const candle = candleFromValues([
            data['k']['t'],
            data['k']['o'],
            data['k']['h'],
            data['k']['l'],
            data['k']['c'],
          ]);
          if (!candle) {
            console.warn('Invalid candle update; skipping update.');
            return;
          }

          candleWatchdog.reset();
          if (!snapshotReady) {
            if (pending.size >= LIMIT) {
              console.warn('Candle buffer limit reached; skipping update.');
              return;
            }
            pending.set(candle.time, candle);
          } else {
            setState((current) => {
              if (current.key !== key) return current;
              const last = current.candles[current.candles.length - 1];
              if (last && candle.time < last.time) return current;
              const candles =
                last?.time === candle.time
                  ? [...current.candles.slice(0, -1), candle]
                  : [...current.candles, candle].slice(-LIMIT);
              return { ...current, candles };
            });
          }
        } else if (data['e'] === '24hrTicker') {
          const ticker = tickerFromMessage(data);
          if (!ticker) {
            console.warn('Invalid market ticker; skipping update.');
            return;
          }

          tickerWatchdog.reset();
          tickerReady = true;
          if (snapshotReady) clearTimeout(timeout);
          setState((current) =>
            current.key === key
              ? {
                  ...current,
                  ticker,
                  error: snapshotReady ? null : current.error,
                }
              : current
          );
        } else {
          console.warn('Unexpected market stream event; skipping update.');
        }
      };
      currentSocket.onerror = () => fail('Market WebSocket connection failed.');
      currentSocket.onclose = () =>
        fail('Market connection disconnected; retrying.');
    }

    connect();
    return () => {
      disposed = true;
      clearTimeout(retryTimer);
      clearTimeout(timeout);
      clearTimeout(stableTimer);
      candleWatchdog.stop();
      tickerWatchdog.stop();
      controller?.abort();
      if (socket) {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;
        socket.close();
      }
    };
  }, [pair, interval, retry, key]);

  return state.key === key
    ? {
        status:
          state.status === 'connected' && !state.ticker
            ? 'connecting'
            : state.status,
        candles: state.candles,
        ticker: state.ticker,
        error: state.error,
      }
    : {
        status: 'connecting',
        candles: [],
        ticker: null,
        error: null,
      };
}
