const DEFAULT_UPDATE_TIMEOUT_MS = 60_000;

export interface UpdateWatchdog {
  reset: () => void;
  stop: () => void;
}

export function createUpdateWatchdog(
  onTimeout: () => void,
  timeoutMs = DEFAULT_UPDATE_TIMEOUT_MS
): UpdateWatchdog {
  let timer: ReturnType<typeof setTimeout> | undefined;

  return {
    reset() {
      clearTimeout(timer);

      const currentTimer = setTimeout(() => {
        if (timer !== currentTimer) return;
        timer = undefined;
        onTimeout();
      }, timeoutMs);

      timer = currentTimer;
    },
    stop() {
      clearTimeout(timer);
      timer = undefined;
    },
  };
}
