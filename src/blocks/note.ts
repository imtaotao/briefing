import type { Formatter } from "../formatter";
import type { NoteBlock } from "../types";
import { renderBlockTitle } from "./title";

export function renderNote(block: NoteBlock, formatter: Formatter) {
  const lines: Array<string> = [];

  if (block.title !== undefined) {
    lines.push(renderBlockTitle("note", block.title, formatter));
  }

  for (const item of block.body) {
    lines.push(formatter.content(item));
  }

  return lines;
}
