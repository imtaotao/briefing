import isUnicodeSupported from "is-unicode-supported";

import type { LogContent } from "../types";
import type { Formatter } from "../formatter";

export type BlockTitleKind =
  | "summary"
  | "rows"
  | "code"
  | "command"
  | "diff"
  | "note"
  | "tasks"
  | "result"
  | "group"
  | "json"
  | "yaml"
  | "tree"
  | "urls";

export function renderBlockTitle(
  kind: BlockTitleKind,
  title: LogContent,
  formatter: Formatter,
) {
  return formatter.scopedTitle(
    `${blockIcon(kind)} ${formatter.content(title)}`,
  );
}

const blockIcon = (kind: BlockTitleKind) => {
  const unicode = isUnicodeSupported();

  switch (kind) {
    case "summary":
      return unicode ? "📋" : "*";
    case "rows":
      return unicode ? "📦" : "#";
    case "code":
      return unicode ? "⌘" : "<>";
    case "command":
      return unicode ? "💻" : "$";
    case "diff":
      return unicode ? "±" : "+/-";
    case "note":
      return unicode ? "💡" : "!";
    case "tasks":
      return unicode ? "✅" : "+";
    case "result":
      return unicode ? "🏁" : "=";
    case "group":
      return unicode ? "▶️" : ">";
    case "json":
      return unicode ? "🧾" : "{}";
    case "yaml":
      return unicode ? "📝" : "---";
    case "tree":
      return unicode ? "🌲" : "/";
    case "urls":
      return unicode ? "🔗" : "@";
  }
};
