import { useEffect, useState } from 'react';
import type {
  BinanceDepthUpdate,
  ConnectionStatus,
  OrderBook,
} from '@crypto-workspace/shared-types';
import { parseDepthUpdate } from '../parsers/parse-depth-update';
import { createUpdateWatchdog } from '../utils/update-watchdog';

interface DepthSnapshot {
  lastUpdateId: number;
  bids: Array<[string, string]>;
  asks: Array<[string, string]>;
}

interface OrderBookConnection {
  status: ConnectionStatus;
  orderBook: OrderBook | null;
  error: string | null;
}

interface OrderBookState extends OrderBookConnection {
  key: string;
}

function isDepthSnapshot(value: unknown): value is DepthSnapshot {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('lastUpdateId' in value) ||
    typeof value.lastUpdateId !== 'number' ||
    !Number.isSafeInteger(value.lastUpdateId) ||
    value.lastUpdateId < 0 ||
    !('bids' in value) ||
    !Array.isArray(value.bids) ||
    !('asks' in value) ||
    !Array.isArray(value.asks)
  )
    return false;
  const valid = (levels: unknown[]) =>
    levels.every(
      (level) =>
        Array.isArray(level) &&
        level.length === 2 &&
        typeof level[0] === 'string' &&
        typeof level[1] === 'string' &&
        /^\d+(?:\.\d+)?$/.test(level[0]) &&
        /^\d+(?:\.\d+)?$/.test(level[1]) &&
        Number.isFinite(Number(level[0])) &&
        Number(level[0]) > 0 &&
        Number.isFinite(Number(level[1])) &&
        Number(level[1]) > 0
    );
  return valid(value.bids) && valid(value.asks);
}

function visibleBook(
  symbol: string,
  updateId: number,
  bids: Map<string, string>,
  asks: Map<string, string>
): OrderBook {
  function levels(map: Map<string, string>, descending: boolean) {
    let total = 0;
    return [...map.entries()]
      .sort(([a], [b]) =>
        descending ? Number(b) - Number(a) : Number(a) - Number(b)
      )
      .slice(0, 12)
      .map(([price, quantity]) => {
        total += Number(price) * Number(quantity);
        return { price, quantity, total: total.toFixed(8) };
      });
  }
  return {
    symbol,
    updateId,
    bids: levels(bids, true),
    asks: levels(asks, false),
  };
}

export function useBinanceOrderBook(
  pair: string,
  retry = 0
): OrderBookConnection {
  const key = `${pair}:${retry}`;
  const [state, setState] = useState<OrderBookState>({
    key,
    status: 'connecting',
    orderBook: null,
    error: null,
  });

  useEffect(() => {
    let disposed = false;
    let socket: WebSocket | undefined;
    let controller: AbortController | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let batchTimer: ReturnType<typeof setTimeout> | undefined;
    let stableTimer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let failActive: ((message: string) => void) | undefined;
    const watchdog = createUpdateWatchdog(() =>
      failActive?.('No order book updates for 60 seconds. Resynchronizing.')
    );
    const symbol = pair.replace('/', '').toUpperCase();

    function connect() {
      if (disposed) return;
      let active = true;
      let snapshot: DepthSnapshot | null = null;
      let synchronized = false;
      let updateId = 0;
      let buffered: BinanceDepthUpdate[] = [];
      const bids = new Map<string, string>();
      const asks = new Map<string, string>();
      const currentController = new AbortController();
      controller = currentController;
      setState((current) => ({
        key,
        status: 'connecting',
        orderBook: null,
        error: current.key === key ? current.error : null,
      }));

      function fail(message: string) {
        if (!active || disposed) return;
        active = false;
        currentController.abort();
        clearTimeout(timer);
        clearTimeout(batchTimer);
        clearTimeout(stableTimer);
        watchdog.stop();
        failActive = undefined;
        batchTimer = undefined;
        if (socket) {
          socket.onclose = null;
          socket.close();
        }
        console.error(message);
        setState({ key, status: 'error', orderBook: null, error: message });
        const delay = Math.round(
          Math.min(30_000, 1000 * 2 ** Math.min(attempts++, 5)) *
            (0.8 + Math.random() * 0.2)
        );
        retryTimer = setTimeout(connect, delay);
      }

      failActive = fail;
      function publish() {
        if (batchTimer !== undefined) return;
        batchTimer = setTimeout(() => {
          batchTimer = undefined;
          if (active && !disposed && synchronized) {
            setState({
              key,
              status: 'connected',
              error: null,
              orderBook: visibleBook(symbol, updateId, bids, asks),
            });
          }
        }, 150);
      }

      function apply(update: BinanceDepthUpdate) {
        if (update.finalUpdateId <= updateId) return;
        if (update.firstUpdateId > updateId + 1) {
          fail('Order book sequence gap; resynchronizing.');
          return;
        }
        for (const [price, quantity] of update.bids) {
          if (Number(quantity) === 0) bids.delete(price);
          else bids.set(price, quantity);
        }
        for (const [price, quantity] of update.asks) {
          if (Number(quantity) === 0) asks.delete(price);
          else asks.set(price, quantity);
        }
        updateId = update.finalUpdateId;
        if (!synchronized) {
          synchronized = true;
          stableTimer = setTimeout(() => {
            attempts = 0;
          }, 30_000);
        }
        publish();
      }

      function synchronize() {
        if (!snapshot || buffered.length === 0 || !active) return;
        if (snapshot.lastUpdateId < buffered[0].firstUpdateId) {
          fail('Order book snapshot is too old; retrying.');
          return;
        }
        const snapshotId = snapshot.lastUpdateId;
        buffered = buffered.filter(
          (update) => update.finalUpdateId > snapshotId
        );
        if (buffered.length === 0) return;
        const updates = buffered;
        updateId = snapshot.lastUpdateId;
        for (const [price, quantity] of snapshot.bids)
          bids.set(price, quantity);
        for (const [price, quantity] of snapshot.asks)
          asks.set(price, quantity);
        buffered = [];
        for (const update of updates) {
          if (!active) break;
          apply(update);
        }
        if (synchronized) clearTimeout(timer);
      }

      try {
        socket = new WebSocket(
          `wss://stream.binance.com:443/ws/${symbol.toLowerCase()}@depth@100ms`
        );
      } catch (error) {
        fail(`Unable to open order book stream: ${String(error)}`);
        return;
      }
      const currentSocket = socket;
      timer = setTimeout(
        () => fail('Order book synchronization timed out.'),
        15_000
      );
      currentSocket.onopen = () => {
        if (!active || disposed) return;
        void (async () => {
          try {
            const response = await fetch(
              `https://api.binance.com/api/v3/depth?symbol=${encodeURIComponent(
                symbol
              )}&limit=1000`,
              { signal: currentController.signal }
            );
            if (!response.ok)
              throw new Error(
                `Order book snapshot failed (${response.status}).`
              );
            const value: unknown = await response.json();
            if (!isDepthSnapshot(value))
              throw new Error('Invalid order book snapshot.');
            if (!active || disposed) return;
            snapshot = value;
            synchronize();
          } catch (error) {
            if (active && !disposed)
              fail(
                error instanceof Error
                  ? error.message
                  : 'Unable to load order book.'
              );
          }
        })();
      };
      currentSocket.onmessage = (event: MessageEvent<unknown>) => {
        if (!active || disposed) return;
        try {
          if (typeof event.data !== 'string')
            throw new Error('Invalid order book message.');
          const value: unknown = JSON.parse(event.data);
          if (
            typeof value === 'object' &&
            value !== null &&
            'e' in value &&
            value.e === 'serverShutdown'
          ) {
            fail('Binance is restarting the order book stream.');
            return;
          }
          const update = parseDepthUpdate(value, symbol);
          if (!update)
            throw new Error('Invalid order book update; resynchronizing.');
          watchdog.reset();
          if (synchronized) apply(update);
          else {
            buffered.push(update);
            if (buffered.length > 2000)
              throw new Error('Order book buffer limit reached.');
            synchronize();
          }
        } catch (error) {
          fail(
            error instanceof Error
              ? error.message
              : 'Unable to process order book update.'
          );
        }
      };
      currentSocket.onerror = () =>
        fail('Order book WebSocket connection failed.');
      currentSocket.onclose = () =>
        fail('Order book disconnected; reconnecting.');
    }

    connect();
    return () => {
      disposed = true;
      controller?.abort();
      clearTimeout(timer);
      clearTimeout(batchTimer);
      clearTimeout(stableTimer);
      clearTimeout(retryTimer);
      watchdog.stop();
      if (socket) {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;
        socket.close();
      }
    };
  }, [pair, retry, key]);

  return state.key === key
    ? {
        status: state.status,
        orderBook: state.orderBook,
        error: state.error,
      }
    : { status: 'connecting', orderBook: null, error: null };
}
