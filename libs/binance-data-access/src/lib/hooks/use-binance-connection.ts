import { useEffect, useState } from 'react';
import type { ConnectionStatus, Trade } from '@crypto-workspace/shared-types';
import { parseTradeMessage } from '../parsers/parse-trade-message';
import { createUpdateWatchdog } from '../utils/update-watchdog';

const STREAM_BASE_URL = 'wss://stream.binance.com:443/ws';
const CONNECTION_TIMEOUT_MS = 10_000;
const STABLE_CONNECTION_MS = 30_000;
const INITIAL_RETRY_MS = 1_000;
const MAX_RETRY_MS = 30_000;
const BATCH_INTERVAL_MS = 150;
const MAX_TRADES = 500;

interface ConnectionState {
  key: string;
  status: ConnectionStatus;
  trades: Trade[];
  error: string | null;
  warning: string | null;
}

interface BinanceConnection {
  status: ConnectionStatus;
  trades: Trade[];
  error: string | null;
  warning: string | null;
}

export function useBinanceConnection(
  pair: string,
  retry = 0
): BinanceConnection {
  const key = `${pair}:${retry}`;
  const [connection, setConnection] = useState<ConnectionState>({
    key,
    status: 'connecting',
    trades: [],
    error: null,
    warning: null,
  });

  useEffect(() => {
    let disposed = false;
    let socket: WebSocket | undefined;
    let connectionTimer: ReturnType<typeof setTimeout> | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let stableTimer: ReturnType<typeof setTimeout> | undefined;
    let batchTimer: ReturnType<typeof setTimeout> | undefined;
    let pendingTrades: Trade[] = [];
    let overflowReported = false;
    let retryCount = 0;
    let warning: string | null = null;
    let errorMessage: string | null = null;
    const watchdog = createUpdateWatchdog(() => {
      console.warn('No trade updates for 60 seconds; reconnecting.');
      errorMessage = 'No trade updates for 60 seconds. Reconnecting.';
      warning = 'The trade feed may have gaps; missed trades are not restored.';
      updateStatus('error');
      socket?.close();
    });

    function updateStatus(status: ConnectionStatus) {
      if (!disposed) {
        setConnection((current) => ({
          key,
          status,
          trades: current.key === key ? current.trades : [],
          error: errorMessage,
          warning,
        }));
      }
    }

    function warnAboutMissingTrades() {
      warning = 'Some trades may be missing; the feed does not backfill gaps.';
      setConnection((current) =>
        current.key === key ? { ...current, warning } : current
      );
    }

    function flushTrades() {
      batchTimer = undefined;
      if (disposed || pendingTrades.length === 0) return;
      const batch = pendingTrades.reverse();
      pendingTrades = [];
      overflowReported = false;
      setConnection((current) => {
        if (current.key !== key) return current;
        const seen = new Set<number>();
        const trades = [...batch, ...current.trades].filter((trade) => {
          if (seen.has(trade.id)) return false;
          seen.add(trade.id);
          return true;
        });
        return { ...current, trades: trades.slice(0, MAX_TRADES) };
      });
    }

    function clearConnectionTimers() {
      clearTimeout(connectionTimer);
      clearTimeout(stableTimer);
      watchdog.stop();
    }

    const symbol = pair.replace('/', '').toLowerCase();
    if (!/^[a-z0-9]+\/[a-z0-9]+$/i.test(pair)) {
      console.error(`Invalid Binance trading pair: ${pair}`);
      errorMessage = 'Invalid trading pair.';
      updateStatus('error');
      return;
    }

    function scheduleReconnect() {
      const baseDelay = Math.min(
        INITIAL_RETRY_MS * 2 ** Math.min(retryCount, 5),
        MAX_RETRY_MS
      );
      const delay = Math.round(baseDelay * (0.8 + Math.random() * 0.2));
      retryCount += 1;
      retryTimer = setTimeout(connect, delay);
    }

    function connect() {
      if (disposed) return;
      clearTimeout(connectionTimer);
      clearTimeout(stableTimer);
      updateStatus('connecting');

      try {
        socket = new WebSocket(`${STREAM_BASE_URL}/${symbol}@trade`);
      } catch (error) {
        console.error('Unable to create Binance WebSocket connection:', error);
        errorMessage = 'Unable to open the trade connection.';
        updateStatus('error');
        scheduleReconnect();
        return;
      }

      const currentSocket = socket;
      let failed = false;

      connectionTimer = setTimeout(() => {
        if (disposed || currentSocket !== socket) return;
        failed = true;
        console.error(`Binance WebSocket connection timed out for ${pair}`);
        errorMessage = 'Trade connection timed out.';
        updateStatus('error');
        currentSocket.close();
      }, CONNECTION_TIMEOUT_MS);

      currentSocket.onopen = () => {
        if (disposed || currentSocket !== socket) return;
        clearTimeout(connectionTimer);
        errorMessage = null;
        warning = null;
        updateStatus('connected');
        watchdog.reset();
        clearTimeout(stableTimer);
        stableTimer = setTimeout(() => {
          retryCount = 0;
        }, STABLE_CONNECTION_MS);
      };

      currentSocket.onerror = () => {
        if (disposed || currentSocket !== socket) return;
        failed = true;
        console.error(`Binance WebSocket connection error for ${pair}`);
        errorMessage = 'Trade connection failed.';
        warnAboutMissingTrades();
        updateStatus('error');
      };

      currentSocket.onmessage = (event: MessageEvent<unknown>) => {
        if (disposed || currentSocket !== socket) return;
        if (typeof event.data !== 'string') {
          console.error('Unexpected non-text Binance WebSocket message');
          warnAboutMissingTrades();
          return;
        }
        try {
          const message: unknown = JSON.parse(event.data);
          if (
            typeof message === 'object' &&
            message !== null &&
            'e' in message &&
            message.e === 'serverShutdown'
          ) {
            currentSocket.close();
            return;
          }
          const trade = parseTradeMessage(message, symbol.toUpperCase());
          if (!trade) {
            console.error('Invalid Binance trade message:', message);
            warnAboutMissingTrades();
            return;
          }
          watchdog.reset();
          if (pendingTrades.length >= MAX_TRADES) {
            pendingTrades.shift();
            if (!overflowReported) {
              console.warn(
                'Trade batch limit reached; older pending trades were discarded.'
              );
              warnAboutMissingTrades();
              overflowReported = true;
            }
          }
          pendingTrades.push(trade);
          if (batchTimer === undefined) {
            batchTimer = setTimeout(flushTrades, BATCH_INTERVAL_MS);
          }
        } catch (error) {
          console.error('Unable to process Binance WebSocket message:', error);
          warnAboutMissingTrades();
        }
      };

      currentSocket.onclose = (event) => {
        clearConnectionTimers();
        if (disposed || currentSocket !== socket) return;
        if (pendingTrades.length > 0) {
          clearTimeout(batchTimer);
          flushTrades();
        }
        warnAboutMissingTrades();
        if (!failed && !errorMessage) {
          console.warn(
            `Binance WebSocket disconnected for ${pair} (code ${event.code}); reconnecting.`
          );
          errorMessage = 'Trade connection disconnected.';
          updateStatus('disconnected');
        }
        scheduleReconnect();
      };
    }

    connect();

    return () => {
      disposed = true;
      clearConnectionTimers();
      clearTimeout(retryTimer);
      clearTimeout(batchTimer);
      pendingTrades = [];
      if (socket) {
        socket.onopen = null;
        socket.onerror = null;
        socket.onmessage = null;
        socket.onclose = null;
        socket.close();
      }
    };
  }, [pair, retry, key]);

  return connection.key === key
    ? {
        status: connection.status,
        trades: connection.trades,
        error: connection.error,
        warning: connection.warning,
      }
    : { status: 'connecting', trades: [], error: null, warning: null };
}
