import type { ColorPalette } from "../logger";
import type { Formatter } from "../formatter";
import type { LiveLine } from "./liveLine";
import type { LoggerSink, LogContent, Progress } from "../types";

export type CreateProgressOptions = {
  content: LogContent;
  total: number;
  formatter: Formatter;
  colors: ColorPalette;
  sink: LoggerSink;
  liveLine: LiveLine | null;
  write(level: "success" | "error" | "info", content: LogContent): void;
};

export function createProgress(options: CreateProgressOptions) {
  if (options.liveLine === null) {
    return createFallbackProgress(options);
  }
  return createLiveProgress(options);
}

const createFallbackProgress = (options: CreateProgressOptions): Progress => {
  let ended = false;

  return {
    update() {},

    succeed(content) {
      if (ended) return;
      ended = true;
      options.write("success", content ?? options.content);
    },

    fail(content) {
      if (ended) return;
      ended = true;
      options.write("error", content ?? options.content);
    },

    stop() {
      ended = true;
    },
  };
};

const createLiveProgress = (options: CreateProgressOptions): Progress => {
  let ended = false;

  const render = (current: number, content?: LogContent) => {
    const safeTotal = Math.max(1, options.total);
    const safeCurrent = Math.max(0, Math.min(current, safeTotal));
    const ratio = safeCurrent / safeTotal;
    const width = progressBarWidth(options.sink.columns ?? null);
    const filled = Math.round(width * ratio);
    const bar = `${"=".repeat(filled)}${"-".repeat(width - filled)}`;
    const label = content ?? options.content;
    options.liveLine?.update(
      `${options.colors.cyan(`[${bar}]`)} ${safeCurrent}/${safeTotal} ${options.formatter.content(label)}`,
    );
  };

  const finish = (level: "success" | "error", content?: LogContent) => {
    if (ended) return;
    ended = true;
    options.liveLine?.clear();
    options.write(level, content ?? options.content);
    options.liveLine?.done();
  };

  render(0);

  return {
    update(current, content) {
      if (!ended) {
        render(current, content);
      }
    },

    succeed(content) {
      finish("success", content);
    },

    fail(content) {
      finish("error", content);
    },

    stop() {
      if (ended) return;
      ended = true;
      options.liveLine?.clear();
    },
  };
};

const progressBarWidth = (columns: number | null) => {
  if (columns === null) {
    return 20;
  }

  return Math.max(10, Math.min(30, columns - 40));
};
