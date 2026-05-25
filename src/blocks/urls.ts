import { isString } from "aidly";

import type { Formatter } from "../formatter";
import type { UrlItem, UrlsBlock } from "../types";
import { renderBlockTitle } from "./title";

export function renderUrlsBlock(block: UrlsBlock, formatter: Formatter) {
  const indent = " ".repeat(block.indent ?? 0);
  const contentIndent = `${indent}  `;
  const lines = [
    `${indent}${renderBlockTitle("urls", block.title ?? "Links", formatter)}`,
    "",
  ];

  for (const item of block.urls) {
    lines.push(`${contentIndent}${renderUrlItem(item, formatter)}`);
  }

  return lines;
}

const renderUrlItem = (item: UrlItem, formatter: Formatter) => {
  if (isString(item)) {
    return formatter.content(formatterToken(item));
  }

  if (item.label === undefined) {
    return formatter.content(formatterToken(item.url));
  }

  return `${formatter.dataKey(formatter.content(item.label))}  ${formatter.content(
    formatterToken(item.url),
  )}`;
};

const formatterToken = (url: string) => {
  return {
    type: "url" as const,
    value: url,
  };
};
