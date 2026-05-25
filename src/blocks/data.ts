import { inspect } from "node:util";

import { stringify as stringifyYamlValue } from "yaml";

import type { Formatter } from "../formatter";
import type { DataBlock } from "../types";
import { renderCodeFrame } from "./code";
import { renderBlockTitle } from "./title";

export function renderJsonBlock(block: DataBlock, formatter: Formatter) {
  return renderDataBlock("json", block, formatter, stringifyJson(block.value));
}

export function renderYamlBlock(block: DataBlock, formatter: Formatter) {
  return renderDataBlock("yaml", block, formatter, stringifyYaml(block.value));
}

const renderDataBlock = (
  kind: "json" | "yaml",
  block: DataBlock,
  formatter: Formatter,
  data: string,
) => {
  const indent = " ".repeat(block.indent ?? 0);
  const title = block.title ?? defaultTitle(kind);

  return [
    `${indent}${renderBlockTitle(kind, title, formatter)}`,
    "",
    ...renderCodeFrame({
      code: data,
      formatter,
      indent: block.indent,
      language: kind,
    }),
  ];
};

const stringifyJson = (value: unknown) => {
  try {
    return JSON.stringify(value, null, 2) ?? "undefined";
  } catch {
    return inspectValue(value);
  }
};

const stringifyYaml = (value: unknown) => {
  try {
    return stringifyYamlValue(value, {
      indent: 2,
      lineWidth: 0,
    }).trimEnd();
  } catch {
    return inspectValue(value);
  }
};

const inspectValue = (value: unknown) => {
  return inspect(value, {
    colors: false,
    depth: null,
    compact: false,
    breakLength: 80,
  });
};

const defaultTitle = (kind: "json" | "yaml") => {
  return kind === "json" ? "JSON" : "YAML";
};
