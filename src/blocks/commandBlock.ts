import type { Formatter } from "../formatter";
import type { CommandBlock } from "../types";
import { getStringWidth, padEndByWidth } from "../utils/stringWidth";
import { renderBlockTitle } from "./title";

const defaultWidth = 54;

export function renderCommandBlock(block: CommandBlock, formatter: Formatter) {
  const indent = " ".repeat(block.indent ?? 0);
  const width = block.width ?? defaultWidth;
  const lines: Array<string> = [
    `${indent}${renderBlockTitle("command", block.title, formatter)}`,
    "",
    `${indent}┌${"─".repeat(width)}┐`,
  ];

  if (block.description !== undefined) {
    lines.push(
      ...contentLines(formatter.content(block.description), indent, width),
    );
  }

  lines.push(
    ...contentLines(
      ["$ ", formatter.content({ type: "command", value: block.command })].join(
        "",
      ),
      indent,
      width,
    ),
  );

  if (block.options && block.options.length > 0) {
    lines.push("");
    lines.push(...contentLines("Options", indent, width));

    const nameWidth = Math.max(
      ...block.options.map((option) => getStringWidth(option.name)),
    );

    for (const option of block.options) {
      lines.push(
        ...contentLines(
          `${padEndByWidth(option.name, nameWidth)}    ${formatter.content(
            option.description,
          )}`,
          indent,
          width,
        ),
      );
    }
  }

  if (block.examples && block.examples.length > 0) {
    lines.push("");
    lines.push(...contentLines("Examples", indent, width));

    for (const [index, example] of block.examples.entries()) {
      if (index > 0) {
        lines.push("");
      }

      lines.push(
        ...contentLines(
          `$ ${formatter.content({ type: "command", value: example.command })}`,
          indent,
          width,
        ),
      );

      if (example.description !== undefined) {
        lines.push(
          ...contentLines(
            `  ${formatter.content(example.description)}`,
            indent,
            width,
          ),
        );
      }
    }
  }

  lines.push(`${indent}└${"─".repeat(width)}┘`);
  return lines;
}

const contentLines = (content: string, indent: string, width: number) => {
  return wrapByWidth(content, width).map((line) => `${indent}  ${line}`);
};

const wrapByWidth = (content: string, width: number) => {
  const leading = content.match(/^ */)?.[0] ?? "";
  const body = content.slice(leading.length);
  const lines: Array<string> = [];
  let line = leading;

  for (const part of body.split(" ")) {
    const candidate =
      line === leading ? `${leading}${part}` : `${line} ${part}`;

    if (line !== leading && getStringWidth(candidate) > width) {
      lines.push(line);
      line = `${leading}${part}`;
      continue;
    }
    line = candidate;
  }

  return lines.length === 0 || line.length > 0 ? [...lines, line] : lines;
};
