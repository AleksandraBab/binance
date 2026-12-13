---
name: binance-market-data
description: 'Use when implementing or changing Binance market data, WebSocket connections, reconnection, order book synchronization, trades, or high-frequency update batching in Crypto Pulse.'
---

# Binance market data workflow

Use this workflow for changes to the exchange integration or how market data
reaches the dashboard. The connection, batched trade feed, and snapshot-based
depth synchronization, ticker, and chart data exist.
Inspect the current code before assuming any behavior is already present.

1. Identify the requested market, stream, and data contract. Check the current
   [official Binance Spot stream documentation](https://github.com/binance/binance-spot-api-docs/blob/master/web-socket-streams.md)
   and REST documentation for endpoint, sequence, and rate-limit requirements.
   Do not assume futures and spot streams have identical semantics.
2. Keep transport, parsing, reconnection, and batching in
   `libs/binance-data-access`; place shared contracts in `libs/shared-types`.
   Keep React presentation in the app and `libs/ui`.
3. For a local order book, follow Binance's documented snapshot and diff-depth
   synchronization procedure. Buffer events while loading the snapshot, check
   update IDs, remove zero-quantity levels, and resynchronize on gaps or
   reconnection. Do not treat a partial-depth stream as a complete order book.
4. For connection and pair changes, clean up sockets, timers, and subscriptions.
   Ensure callbacks or snapshots from a previous connection cannot overwrite the
   current pair. Expose connection and error states honestly.
5. Apply every required ordered depth update to the book before batching UI
   notifications. Do not drop sequence-dependent messages to throttle renders.
   Bound buffering and handle overflow explicitly, including resynchronization
   where needed.
6. Validate the specific behavior changed using the available project checks
   and an appropriate manual verification. Report what was and was not verified;
   do not add tests unless requested. Update documentation for new setup or
   user-visible behavior.
