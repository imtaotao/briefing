import type { Formatter } from "../formatter";
import type { GroupBlock } from "../types";
import { renderBlockTitle } from "./title";

export function renderGroupTitle(block: GroupBlock, formatter: Formatter) {
  const indent = " ".repeat(block.indent ?? 0);
  return `${indent}${renderBlockTitle("group", block.title, formatter)}`;
}
