const UPDATE_TIMEOUT_MS = 60_000;

interface UpdateWatchdog {
  reset: () => void;
  stop: () => void;
}

export function createUpdateWatchdog(onTimeout: () => void): UpdateWatchdog {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    reset() {
      clearTimeout(timer);
      timer = setTimeout(onTimeout, UPDATE_TIMEOUT_MS);
    },
    stop() {
      clearTimeout(timer);
      timer = undefined;
    },
  };
}
