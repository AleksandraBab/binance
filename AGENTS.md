# Project instructions

Crypto Pulse is an Nx monorepo for a real-time crypto dashboard. A Binance Spot
WebSocket connection, live trade feed, synchronized order book, candlestick
chart, and market summary exist. See
[README.md](README.md) for the workspace structure and commands.

## Conventions

- Write source code, UI copy, and project documentation in English. Respond in
  the user's preferred language in chat.
- Use class selectors for styling; do not use HTML tag, universal, or
  pseudo-class-only selectors, including in global styles. Keep semantic HTML.
- Use pixels rather than `rem` for sizes. Define shared colors and font sizes
  in `libs/ui/src/styles/tokens.css` and use those tokens in stylesheets.
- Organize UI components by responsibility: give each component its own file
  and colocate its styles instead of collecting components in a single UI file.
  Export reusable components through the library's public entry point.
- Use TypeScript throughout and type all values, parameters, return values,
  and data contracts explicitly or through safe inference. Avoid `any` and
  validate external data before use.
- Define component props in a separate named `ComponentNameProps` interface,
  never inline in the component signature. Components without props do not
  need an empty interface.
- Preserve the Nx dependency boundaries defined in `eslint.config.mjs`. Put
  dashboard functionality in `libs/dashboard`, reusable UI in `libs/ui`, market
  data access in `libs/binance-data-access`, and shared contracts in
  `libs/shared-types`. Keep applications focused on entry points and composition.
- Keep exchange-specific logic out of presentation components. Use public
  library entry points rather than cross-project internal paths.
- Do not present placeholder data or connection status as live market data.
- Do not add test infrastructure or tests unless requested. Validate changes
  with relevant existing lint, build, and typecheck targets when applicable.
- Use supported Node.js versions and package-manager commands from the README.
  Update the README when setup or architecture changes.
- Keep secrets out of the repository; the intended market data integration
  uses public exchange APIs and does not require credentials.
