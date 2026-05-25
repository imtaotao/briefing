import { Logger } from "../index";
import type { LoggerOptions, LoggerSink } from "../types";

export type MemoryLogger = {
  logger: Logger;
  sink: LoggerSink;
  stdout: Array<string>;
  stderr: Array<string>;
};

export function createMemorySink(isTTY = false) {
  const stdout: Array<string> = [];
  const stderr: Array<string> = [];
  const sink: LoggerSink = {
    stdout: (message) => stdout.push(message),
    stderr: (message) => stderr.push(message),
    isTTY,
    columns: 80,
  };

  return { sink, stdout, stderr };
}

export function createLogger(options: LoggerOptions = {}) {
  const output = createMemorySink();
  const logger = new Logger({
    colors: false,
    sink: output.sink,
    ...options,
  });

  return {
    logger,
    ...output,
  };
}

export function stripAnsi(value: string) {
  return value.replace(/\u001b\[[0-9;]*m/g, "");
}
