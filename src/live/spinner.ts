import isUnicodeSupported from "is-unicode-supported";

import type { Formatter } from "../formatter";
import type { LoggerSink } from "../types";
import type { LiveLine } from "./liveLine";
import type { LogContent, Spinner } from "../types";

export type CreateSpinnerOptions = {
  content: LogContent;
  formatter: Formatter;
  sink: LoggerSink;
  liveLine: LiveLine | null;
  write(
    level: "success" | "warn" | "error" | "info",
    content: LogContent,
  ): void;
};

export function createSpinner(options: CreateSpinnerOptions) {
  if (options.liveLine === null) {
    return createFallbackSpinner(options);
  }
  return createLiveSpinner(options);
}

const createFallbackSpinner = (options: CreateSpinnerOptions): Spinner => {
  let active = false;
  let ended = false;

  return {
    start() {
      if (active || ended) return;
      active = true;
    },

    text() {},

    succeed(content) {
      if (ended) return;
      ended = true;
      options.write("success", content ?? options.content);
    },

    warn(content) {
      if (ended) return;
      ended = true;
      options.write("warn", content ?? options.content);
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

const createLiveSpinner = (options: CreateSpinnerOptions): Spinner => {
  const frames = isUnicodeSupported()
    ? ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]
    : ["-", "\\", "|", "/"];
  let frameIndex = 0;
  let active = false;
  let ended = false;
  let text = options.content;
  let interval: NodeJS.Timeout | null = null;

  const render = () => {
    options.liveLine?.update(
      `${frames[frameIndex]} ${options.formatter.content(text)}`,
    );
    frameIndex = (frameIndex + 1) % frames.length;
  };

  const finish = (
    level: "success" | "warn" | "error",
    content?: LogContent,
  ) => {
    if (ended) return;
    ended = true;
    active = false;

    if (interval !== null) {
      clearInterval(interval);
      interval = null;
    }

    options.liveLine?.clear();
    options.write(level, content ?? text);
    options.liveLine?.done();
  };

  return {
    start() {
      if (active || ended) return;
      active = true;
      render();
      interval = setInterval(render, 80);
    },

    text(content) {
      text = content;
      if (active) {
        render();
      }
    },

    succeed(content) {
      finish("success", content ?? options.content);
    },

    warn(content) {
      finish("warn", content);
    },

    fail(content) {
      finish("error", content);
    },

    stop() {
      if (ended) return;
      ended = true;
      active = false;

      if (interval) {
        clearInterval(interval);
        interval = null;
      }
      options.liveLine?.clear();
    },
  };
};
