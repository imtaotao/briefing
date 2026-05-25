import { inspect } from "node:util";

import { isArray, isObject, isPrimitiveValue } from "aidly";

import { highlightTerminalCode } from "./highlight";
import type { ColorPalette } from "./logger";
import { isLoggerToken, renderToken } from "./tokens";
import type { LogContent, LogLevel, LogValue } from "./types";

export type FormatOptions = {
  prefix: string;
  scope: string;
  childScopes: Array<string>;
  colors: boolean;
  verbose: boolean;
  palette: ColorPalette;
};

export class Formatter {
  constructor(private readonly options: FormatOptions) {}

  get colors() {
    return this.options.palette;
  }

  line(level: LogLevel, content: LogContent) {
    const renderedContent = this.levelContent(level, this.content(content));

    return [this.badge(level), this.childLabel(), renderedContent]
      .filter(Boolean)
      .join(" ");
  }

  debugLines(content: LogContent, meta?: unknown) {
    const lines = [
      [
        this.options.palette.cyan("▌"),
        this.options.palette.bgCyan(this.options.palette.black("DEBUG")),
        this.text(this.content(content)),
      ].join(" "),
    ];

    if (meta === undefined) {
      return lines;
    }

    const renderedMeta = inspect(meta, {
      colors: this.options.colors,
      depth: 4,
      maxArrayLength: 20,
      maxStringLength: 300,
      compact: 3,
      breakLength: 80,
    });

    lines.push(
      ...renderedMeta.split("\n").map((line, index) => {
        const marker = index === 0 ? "↳" : " ";
        return `  ${this.options.palette.cyan(marker)} ${this.options.palette.dim(line)}`;
      }),
    );

    return lines;
  }

  content(content: LogContent) {
    const values = isArray(content) ? content : [content];
    return values.map((value) => this.value(value)).join("");
  }

  syntax(code: string, language?: string) {
    return highlightTerminalCode(code, language, this.options.palette);
  }

  scopedTitle(content: string) {
    return [this.badge("info"), this.childLabel(), content]
      .filter(Boolean)
      .join(" ");
  }

  value(value: LogValue) {
    if (isLoggerToken(value)) {
      return renderToken(value, this.options.palette);
    }
    if (isErrorValue(value)) {
      return this.errorValue(value);
    }
    if (isPrimitiveValue(value)) {
      return String(value);
    }

    return inspect(value, {
      colors: this.options.colors,
      depth: null,
      compact: true,
      breakLength: Number.POSITIVE_INFINITY,
    });
  }

  subtle(content: string) {
    return this.options.palette.dim(content);
  }

  text(content: string) {
    return this.options.palette.bold(this.options.palette.whiteBright(content));
  }

  dataKey(content: string) {
    return this.options.palette.bold(this.options.palette.cyan(content));
  }

  dataString(content: string) {
    return this.options.palette.green(content);
  }

  dataValue(content: string) {
    return this.options.palette.yellow(content);
  }

  dataPath(content: string) {
    return this.options.palette.cyan(content);
  }

  private badge(level: LogLevel) {
    const parts = [this.options.prefix, this.options.scope].filter(Boolean);

    if (parts.length === 0) {
      return "";
    }

    const badge = `${parts.join(" ")} ›`;

    switch (level) {
      case "info":
        return this.options.palette.dim(this.options.palette.cyan(badge));
      case "success":
        return this.options.palette.dim(this.options.palette.green(badge));
      case "warn":
        return this.options.palette.dim(this.options.palette.yellow(badge));
      case "error":
        return this.options.palette.dim(this.options.palette.red(badge));
      case "debug":
        return this.options.palette.dim(this.options.palette.cyan(badge));
      case "log":
        return this.options.palette.dim(badge);
    }
  }

  private childLabel() {
    if (this.options.childScopes.length === 0) {
      return "";
    }
    return this.options.palette.dim(this.options.childScopes.join(" "));
  }

  private levelContent(level: LogLevel, content: string) {
    switch (level) {
      case "success":
        return this.options.palette.bold(this.options.palette.green(content));
      case "warn":
        return this.options.palette.bold(this.options.palette.yellow(content));
      case "error":
        return this.options.palette.bold(this.options.palette.red(content));
      case "debug":
        return this.options.palette.bold(
          this.options.palette.whiteBright(content),
        );
      case "info":
      case "log":
        return this.options.palette.bold(
          this.options.palette.whiteBright(content),
        );
    }
  }

  private errorValue(error: Error) {
    if (this.options.verbose && error.stack) {
      return error.stack;
    }
    return error.message || error.name;
  }
}

const isErrorValue = (value: unknown): value is Error => {
  return isObject(value) && value instanceof Error;
};
