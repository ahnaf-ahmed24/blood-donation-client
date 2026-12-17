"use client";

import { useEffect } from "react";

/**
 * Runs `load` whenever its identity changes — i.e. when the query it closes
 * over (page, filter, id) changes.
 *
 * Why the microtask: `react-hooks/set-state-in-effect` rejects an effect that
 * calls a loader which performs a *synchronous* state update, and every loader
 * here starts by flipping its `loading` flag. Deferring the call moves that
 * update out of the effect pass without changing behaviour — the fetch still
 * starts in the same frame, before the browser paints.
 *
 * The loader must therefore only be reachable through this hook (or an event
 * handler), never invoked directly from an effect body.
 */
export function useDeferredLoad(load: () => void | Promise<void>): void {
  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);
}

export default useDeferredLoad;
