# Crypto Pulse

A portfolio project foundation: a React crypto market dashboard in an Nx monorepo. The responsive dashboard currently provides a local trading-pair selector and empty states, **without an exchange connection**. Prices, trades, charts, and order book data are not yet available; selecting a pair only changes the displayed labels.

## Project structure

- `apps/crypto-pulse` — the dashboard application entry point.
- `apps/ui-showcase` — a small showcase for shared components.
- `libs/dashboard` — the dashboard feature, including its market sections and pair selector.
- `libs/ui` — UI components independent of the data access layer.
- `libs/binance-data-access` — reserved for the WebSocket client, message processing, and React hooks.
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

## Next steps

1. Define market data types and implement a WebSocket connection with reconnection.
2. Synchronize the order book correctly using a Binance snapshot and streaming updates.
3. Add update batching, virtualization, trading pair switching, and charts.
