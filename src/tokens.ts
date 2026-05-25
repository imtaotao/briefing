import { inspect } from "node:util";

import { isNumber, isPrimitiveValue } from "aidly";

import type { ColorPalette } from "./logger";
import type { LoggerToken, LoggerTokenType } from "./types";

export function createToken(type: LoggerTokenType, value: unknown) {
  return { type, value };
}

export function isLoggerToken(value: unknown): value is LoggerToken {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    "value" in value &&
    isTokenType((value as LoggerToken).type)
  );
}

export function renderToken(token: LoggerToken, colors: ColorPalette) {
  switch (token.type) {
    case "package":
      return colors.cyan(colors.bold(String(token.value)));
    case "path":
      return colors.cyan(String(token.value));
    case "command":
      return colors.cyan(`\`${String(token.value)}\``);
    case "version":
      return colors.magenta(String(token.value));
    case "value":
      return colors.yellow(formatValue(token.value));
    case "url":
      return colors.underline(colors.cyan(String(token.value)));
    case "duration":
      return colors.yellow(formatDuration(token.value));
    case "size":
      return colors.yellow(formatSize(token.value));
    case "status":
      return renderStatus(String(token.value), colors);
  }
}

export function formatValue(value: unknown) {
  if (isPrimitiveValue(value)) {
    return String(value);
  }

  return inspect(value, {
    colors: false,
    depth: null,
    compact: true,
    breakLength: Number.POSITIVE_INFINITY,
  });
}

export function formatDuration(value: unknown) {
  const milliseconds = isNumber(value) ? value : Number(value);

  if (!Number.isFinite(milliseconds)) {
    return String(value);
  }

  if (milliseconds < 1000) {
    return `${Math.round(milliseconds)}ms`;
  }

  return `${(milliseconds / 1000).toFixed(2)}s`;
}

export function formatSize(value: unknown) {
  const bytes = isNumber(value) ? value : Number(value);

  if (!Number.isFinite(bytes)) {
    return String(value);
  }

  if (bytes < 1000) {
    return `${bytes} B`;
  }

  if (bytes < 1000 * 1000) {
    return `${(bytes / 1000).toFixed(1)} kB`;
  }

  return `${(bytes / 1000 / 1000).toFixed(1)} MB`;
}

const renderStatus = (status: string, colors: ColorPalette) => {
  switch (status) {
    case "ready":
    case "success":
    case "passed":
      return colors.green(status);
    case "skipped":
    case "pending":
      return colors.gray(status);
    case "warn":
    case "warning":
      return colors.yellow(status);
    case "error":
    case "failed":
      return colors.red(status);
    default:
      return colors.blue(status);
  }
};

const isTokenType = (value: unknown): value is LoggerTokenType => {
  return (
    value === "package" ||
    value === "path" ||
    value === "command" ||
    value === "version" ||
    value === "value" ||
    value === "url" ||
    value === "duration" ||
    value === "size" ||
    value === "status"
  );
};
