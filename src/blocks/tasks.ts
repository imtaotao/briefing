import isUnicodeSupported from "is-unicode-supported";

import type { ColorPalette } from "../logger";
import type { Formatter } from "../formatter";
import type { TaskStatus, TasksBlock } from "../types";
import { renderBlockTitle } from "./title";

export function renderTasks(
  block: TasksBlock,
  formatter: Formatter,
  colors: ColorPalette,
) {
  const unicode = isUnicodeSupported();
  const indent = " ".repeat(block.indent ?? 0);
  const contentIndent = `${indent}  `;
  const lines: Array<string> = [];

  if (block.title !== undefined) {
    lines.push(renderBlockTitle("tasks", block.title, formatter));
  }

  for (const task of block.tasks) {
    const status = taskStatus(task.status, unicode);
    lines.push(
      `${contentIndent}${colorStatus(
        status,
        task.status,
        colors,
      )} ${formatter.content(task.title)}`,
    );
  }

  return lines;
}

const taskStatus = (status: TaskStatus, unicode: boolean) => {
  switch (status) {
    case "success":
      return unicode ? "[✓]" : "[ok]";
    case "error":
      return unicode ? "[✕]" : "[x]";
    case "warn":
      return "[!]";
    case "running":
      return unicode ? "[…]" : "[~]";
    case "pending":
      return unicode ? "[○]" : "[ ]";
    case "skipped":
      return "[-]";
  }
};

const colorStatus = (
  value: string,
  status: TaskStatus,
  colors: ColorPalette,
) => {
  switch (status) {
    case "success":
      return colors.green(value);
    case "error":
      return colors.red(value);
    case "warn":
      return colors.yellow(value);
    case "running":
      return colors.cyan(value);
    case "pending":
    case "skipped":
      return colors.gray(value);
  }
};
