import type { Formatter } from "../formatter";
import type { SummaryBlock } from "../types";
import { getStringWidth, padEndByWidth } from "../utils/stringWidth";
import { renderBlockTitle } from "./title";

export function renderSummary(block: SummaryBlock, formatter: Formatter) {
  const indent = " ".repeat(block.indent ?? 0);
  const contentIndent = `${indent}  `;
  const entries = Object.entries(block.values);
  const lines: Array<string> = [];
  const keyWidth =
    block.width ?? Math.max(0, ...entries.map(([key]) => getStringWidth(key)));

  if (block.title !== undefined) {
    lines.push(
      `${indent}${renderBlockTitle("summary", block.title, formatter)}`,
    );
    lines.push("");
  }

  for (const [key, value] of entries) {
    lines.push(
      `${contentIndent}${padEndByWidth(key, keyWidth)}  ${formatter.content(
        value,
      )}`,
    );
  }

  return lines;
}
