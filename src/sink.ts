import { isCI } from "ci-info";

import { createLiveLine } from "./live/liveLine";
import type { LoggerSink } from "./types";

const defaultIsTTY = Boolean(process.stdout.isTTY && !isCI);

export const defaultSink: LoggerSink = {
  stdout: (message) => console.log(message),
  stderr: (message) => console.error(message),
  isTTY: defaultIsTTY,
  columns: process.stdout.columns,
  liveLine: defaultIsTTY ? createLiveLine() : undefined,
};

export function normalizeSink(sink: LoggerSink | undefined) {
  return sink ?? defaultSink;
}
