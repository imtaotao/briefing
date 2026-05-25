import logUpdate from "log-update";

import type { LoggerLiveLine } from "../types";

export type LiveLine = LoggerLiveLine;

export function createLiveLine(): LiveLine {
  return {
    update: (message) => logUpdate(message),
    done: () => logUpdate.done(),
    clear: () => logUpdate.clear(),
  };
}
