import type { Formatter } from "../formatter";
import type { LogValue, ResultBlock, ResultStatus } from "../types";
import { getStringWidth, padEndByWidth } from "../utils/stringWidth";
import { renderBlockTitle } from "./title";

export function renderResultBlock(block: ResultBlock, formatter: Formatter) {
  const indent = " ".repeat(block.indent ?? 0);
  const contentIndent = `${indent}  `;
  const lines: Array<string> = [
    `${indent}${renderBlockTitle("result", block.title, formatter)}`,
    `${contentIndent}${renderStatus(block.status, formatter)}`,
  ];

  if (block.body && block.body.length > 0) {
    lines.push("");
    lines.push(
      ...block.body.map((item) => `${contentIndent}${formatter.content(item)}`),
    );
  }

  if (block.details && Object.keys(block.details).length > 0) {
    lines.push("");
    lines.push(...renderDetails(block.details, formatter, contentIndent));
  }

  return lines;
}

const renderStatus = (status: ResultStatus, formatter: Formatter) => {
  switch (status) {
    case "success":
      return formatter.dataString("✓ success");
    case "warn":
      return formatter.dataValue("! warning");
    case "error":
      return formatter.dataValue("✕ error");
    case "info":
      return formatter.dataPath("i info");
  }
};

const renderDetails = (
  details: Record<string, LogValue>,
  formatter: Formatter,
  indent: string,
) => {
  const entries = Object.entries(details);
  const keyWidth = Math.max(0, ...entries.map(([key]) => getStringWidth(key)));

  return entries.map(
    ([key, value]) =>
      `${indent}${formatter.subtle(padEndByWidth(key, keyWidth))}  ${formatter.content(value)}`,
  );
};
