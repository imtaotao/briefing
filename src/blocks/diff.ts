import type { Formatter } from "../formatter";
import type { DiffBlock, DiffFile, DiffHunk, DiffLine } from "../types";
import { renderBlockTitle } from "./title";

export function renderDiffBlock(block: DiffBlock, formatter: Formatter) {
  const indent = " ".repeat(block.indent ?? 0);
  const contentIndent = `${indent}  `;
  const lines: Array<string> = [];

  if (block.title !== undefined) {
    lines.push(`${indent}${renderBlockTitle("diff", block.title, formatter)}`);
    lines.push("");
  }

  const rendered =
    "diff" in block && block.diff !== undefined
      ? renderUnifiedDiff(normalizeDiff(block.diff), formatter)
      : renderDiffFiles(block.files ?? [], formatter);

  if (rendered.length === 0) {
    lines.push(`${contentIndent}${formatter.subtle("No changes")}`);
  } else {
    lines.push(...rendered.map((line) => `${contentIndent}${line}`));
  }

  return lines;
}

const normalizeDiff = (diff: NonNullable<DiffBlock["diff"]>) => {
  return Array.isArray(diff) ? diff.join("\n") : diff;
};

const renderUnifiedDiff = (diff: string, formatter: Formatter) => {
  const trimmed = diff.trimEnd();
  if (trimmed.length === 0) {
    return [];
  }
  return trimmed
    .split("\n")
    .map((line) => renderUnifiedDiffLine(line, formatter));
};

const renderUnifiedDiffLine = (line: string, formatter: Formatter) => {
  if (line.startsWith("diff --git ")) {
    return formatter.dataPath(line);
  }
  if (line.startsWith("@@")) {
    return formatter.dataKey(line);
  }
  if (line.startsWith("+++") || line.startsWith("---")) {
    return formatter.subtle(line);
  }
  if (line.startsWith("+")) {
    return diffAdd(line, formatter);
  }
  if (line.startsWith("-")) {
    return diffRemove(line, formatter);
  }
  return formatter.subtle(line);
};

const renderDiffFiles = (files: Array<DiffFile>, formatter: Formatter) => {
  const lines: Array<string> = [];

  for (const [index, file] of files.entries()) {
    if (index > 0) {
      lines.push("");
    }

    lines.push(
      formatter.dataPath(
        file.oldPath ? `${file.oldPath} -> ${file.path}` : file.path,
      ),
    );

    for (const hunk of file.hunks) {
      lines.push(renderHunkHeader(hunk, formatter));

      for (const line of hunk.lines) {
        lines.push(renderDiffLine(line, formatter));
      }
    }
  }

  return lines;
};

const renderHunkHeader = (hunk: DiffHunk, formatter: Formatter) => {
  const header =
    hunk.header ??
    `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`;

  return formatter.dataKey(header);
};

const renderDiffLine = (line: DiffLine, formatter: Formatter) => {
  switch (line.type) {
    case "add":
      return diffAdd(`+${line.content}`, formatter);
    case "remove":
      return diffRemove(`-${line.content}`, formatter);
    case "context":
      return formatter.subtle(` ${line.content}`);
  }
};

const diffAdd = (content: string, formatter: Formatter) => {
  return diffTone(content, formatter, { red: 135, green: 184, blue: 127 });
};

const diffRemove = (content: string, formatter: Formatter) => {
  return diffTone(content, formatter, { red: 214, green: 112, blue: 112 });
};

const diffTone = (
  content: string,
  formatter: Formatter,
  color: { red: number; green: number; blue: number },
) => {
  return formatter.colors.rgb(color.red, color.green, color.blue)(content);
};
