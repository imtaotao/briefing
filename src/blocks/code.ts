import stringWidth from "string-width";
import type { CodeBlock } from "../types";
import type { Formatter } from "../formatter";
import { renderBlockTitle } from "./title";

export function renderCodeBlock(block: CodeBlock, formatter: Formatter) {
  const indent = " ".repeat(block.indent ?? 0);
  const lines: Array<string> = [];

  if (block.title !== undefined) {
    lines.push(`${indent}${renderBlockTitle("code", block.title, formatter)}`);
    lines.push("");
  }

  lines.push(
    ...renderCodeFrame({
      code: block.code,
      formatter,
      indent: block.indent,
      language: block.language,
    }),
  );

  return lines;
}

export function renderCodeFrame(options: {
  code: CodeBlock["code"];
  formatter: Formatter;
  indent?: number;
  language?: string;
}) {
  const indent = " ".repeat(options.indent ?? 0);
  const contentIndent = `${indent}  `;
  const language = options.language ?? "code";
  const code = normalizeCode(options.code);
  const rawLines = code.split("\n");
  const highlightedLines = options.formatter
    .syntax(code, options.language)
    .split("\n");
  const width = Math.max(
    stringWidth(language),
    ...rawLines.map((line) => stringWidth(line)),
  );
  const lines: Array<string> = [];

  lines.push(
    `${contentIndent}${renderCodeFrameHeader(language, width, options.formatter)}`,
  );
  lines.push(`${contentIndent}${renderCodeFrameLine("", 0, width)}`);
  lines.push(
    ...highlightedLines.map((line, index) => {
      const rawLine = rawLines[index] ?? "";
      return `${contentIndent}${renderCodeFrameLine(
        line,
        stringWidth(rawLine),
        width,
      )}`;
    }),
  );
  lines.push(
    `${contentIndent}${renderCodeFrameFooter(width, options.formatter)}`,
  );

  return lines;
}

const normalizeCode = (code: CodeBlock["code"]) => {
  return Array.isArray(code) ? code.join("\n") : code;
};

const renderCodeFrameHeader = (
  language: string,
  width: number,
  formatter: Formatter,
) => {
  const label = formatter.subtle(language);
  const line = renderCodeFrameLine(label, stringWidth(language), width);

  return `${formatter.subtle("┌")}${line}${formatter.subtle("┐")}`;
};

const renderCodeFrameLine = (
  content: string,
  contentWidth: number,
  width: number,
) => {
  return `  ${content}${" ".repeat(width - contentWidth)}  `;
};

const renderCodeFrameFooter = (width: number, formatter: Formatter) => {
  return `${formatter.subtle("└")}${" ".repeat(width + 4)}${formatter.subtle("┘")}`;
};
