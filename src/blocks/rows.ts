import type { Formatter } from "../formatter";
import type { RowsBlock } from "../types";
import { renderBlockTitle } from "./title";
import { getStringWidth, padEndByWidth } from "../utils/stringWidth";

export function renderRows(block: RowsBlock, formatter: Formatter) {
  const indent = " ".repeat(block.indent ?? 0);
  const contentIndent = `${indent}  `;
  const gap = " ".repeat(block.gap ?? 2);
  const rows = block.columns ? [block.columns, ...block.rows] : block.rows;
  const lines: Array<string> = [];

  if (block.title !== undefined) {
    lines.push(`${indent}${renderBlockTitle("rows", block.title, formatter)}`);

    if (rows.length > 0 || block.empty !== undefined) {
      lines.push("");
    }
  }

  if (rows.length === 0) {
    if (block.empty !== undefined) {
      lines.push(`${contentIndent}${formatter.content(block.empty)}`);
    }

    return lines;
  }

  const renderedRows = rows.map((row) =>
    row.map((column) => formatter.content(column)),
  );
  const columnCount = Math.max(...renderedRows.map((row) => row.length));
  const widths = Array.from({ length: columnCount }, (_unused, index) =>
    Math.max(...renderedRows.map((row) => getColumnWidth(row[index]))),
  );

  for (const row of renderedRows) {
    const columns = row.map((column, index) =>
      index === row.length - 1 ? column : padEndByWidth(column, widths[index]),
    );

    lines.push(`${contentIndent}${columns.join(gap)}`);
  }

  return lines;
}

const getColumnWidth = (value: string | undefined) => {
  return value === undefined ? 0 : getStringWidth(value);
};
