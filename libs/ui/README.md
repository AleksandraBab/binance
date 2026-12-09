# ui

This library was generated with [Nx](https://nx.dev).

Shared UI components used by the dashboard and showcase.

`Select` is controlled by its caller and accepts a label, value, options with
separate values and labels, and an `onChange` callback. `Card` provides a shared
surface while callers own its content and layout.

Colors and font sizes are defined in `src/styles/tokens.css`. The library's
public entry point loads these tokens; apply the `crypto-theme` class to a
common ancestor of the app and UI components so they inherit the variables.
