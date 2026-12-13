# Crypto Pulse

A React crypto market dashboard in an Nx monorepo. The dashboard uses public Binance Spot APIs to display a candlestick chart, 24-hour market summary, recent trades, and a locally synchronized order book.

## Project structure

- `apps/crypto-pulse` — the dashboard application entry point.
- `apps/ui-showcase` — a small showcase for shared components.
- `libs/dashboard` — the dashboard feature, including its market sections and pair selector.
- `libs/ui` — UI components independent of the data access layer.
- `libs/binance-data-access` — Binance WebSocket connections, trade batching, depth snapshot synchronization, candle history, ticker data, and React hooks.
- `libs/shared-types` — shared types.

Nx tags and the `@nx/enforce-module-boundaries` rule in `eslint.config.mjs` enforce dependency constraints: applications and features can use the permitted libraries; UI and data access can use shared types but cannot depend on features or applications; shared types cannot depend on other layers. Run `npx nx graph` to view the actual project dependencies.

## Getting started

Requires Node.js 22.13+ (or 24+) and npm.

```bash
npm ci
npx nx serve crypto-pulse
npx nx serve ui-showcase
```

The dashboard runs at http://localhost:4200 and the showcase at http://localhost:4201.

```bash
npx nx run-many -t lint build
npx nx graph
```

## AI-assisted development

- [`AGENTS.md`](AGENTS.md) provides project-wide guidance for compatible AI
  coding agents, including GitHub Copilot.
- [Binance market data skill](.github/skills/binance-market-data/SKILL.md)
  provides an on-demand workflow for exchange integration and order book
  changes in clients that support repository skills.

These instructions guide assistants; Nx and ESLint enforce the configured
module boundaries. AI-generated changes still require human review and
verification.

## Market data

Connections retry with capped exponential backoff and jitter. Changing pairs closes the previous connections and clears their data. The dashboard shows the state of each feed separately; the header badge refers to trades. Use **Reconnect** to restart all feeds. Availability depends on access to Binance's public REST and WebSocket endpoints.

Each stream has a 60-second inactivity watchdog. If trade, depth, candle, or ticker updates stop arriving, the affected connection is restarted and the dashboard displays the reason. Inactivity does not prove a connection has failed: quiet markets or browser timer throttling can also trigger a retry. The chart and ticker use separate watchdogs on their shared connection. The latest connection error remains visible during automatic retries and is cleared after recovery.

Trade messages are batched every 150 ms, limited to the newest 500, and displayed in a virtualized list. During a burst, only the newest 500 pending messages are retained before the next batch. A warning remains visible if messages are discarded, invalid, or the connection is interrupted; it clears when switching pairs or manually reconnecting. The feed only includes trades received while connected; it does not backfill gaps after a disconnect. Green and red indicate buy- and sell-initiated trades respectively, and times use the browser's local timezone.

The order book opens a 100 ms diff-depth stream, buffers updates, and fetches a REST snapshot with up to 1000 levels per side. It waits for a bridging update before displaying the book, checks sequence IDs, removes zero quantities, and reconnects after a gap, invalid update, buffer overflow, or snapshot mismatch. UI updates are batched every 150 ms. The total column is cumulative quote-asset value (`price × quantity`), calculated from the best visible level outward. Levels outside the initial snapshot remain unknown until Binance reports a change to them; the book is not guaranteed to include all exchange levels.

The chart loads up to 300 historical UTC candles via REST and applies live kline updates from the WebSocket. Available intervals are 1m, 5m, 15m, 1h, 4h, and 1d. The market summary uses Binance's rolling 24-hour ticker; volume is in the base asset. The chart and ticker reconnect together and clear stale data while recovering.

React error boundaries isolate rendering failures in each dashboard section and offer a retry; a dashboard-level boundary provides a fallback for other React rendering failures. Network and asynchronous errors are handled by the data access hooks rather than by error boundaries.

## Highcharts licensing

The chart uses [Highcharts Stock](https://www.highcharts.com/products/stock/). Highcharts has separate commercial and non-commercial licensing terms. Check the [Highcharts license information](https://www.highcharts.com/license/) and confirm that your intended deployment and portfolio use are permitted; a commercial use may require a paid license. The Highcharts credit remains visible.
