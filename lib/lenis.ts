import type Lenis from "lenis";

/**
 * Shared handle on the Lenis instance so overlays can freeze the page behind them.
 * SmoothScroll fills this in; anything that opens a modal calls stop()/start().
 */
export const lenisRef: { current: Lenis | null } = { current: null };
