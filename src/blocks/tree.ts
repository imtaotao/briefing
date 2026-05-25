import { isString } from "aidly";

import type { Formatter } from "../formatter";
import type { TreeBlock, TreeItem } from "../types";
import { renderBlockTitle } from "./title";

type TreeNode = {
  name: string;
  children: Array<TreeNode>;
};

export function renderTreeBlock(block: TreeBlock, formatter: Formatter) {
  const indent = " ".repeat(block.indent ?? 0);
  const contentIndent = `${indent}  `;

  return [
    `${indent}${renderBlockTitle("tree", block.title ?? "Files", formatter)}`,
    "",
    ...renderTree(normalizeTree(block.tree), contentIndent, formatter),
  ];
}

const renderTree = (
  nodes: Array<TreeNode>,
  indent: string,
  formatter: Formatter,
): Array<string> => {
  return nodes.flatMap((node, index) => {
    const last = index === nodes.length - 1;
    const branch = last ? "└─ " : "├─ ";
    const childIndent = `${indent}${last ? "   " : "│  "}`;

    return [
      `${formatter.subtle(indent)}${formatter.subtle(branch)}${formatNodeName(
        node,
        formatter,
      )}`,
      ...renderTree(node.children, childIndent, formatter),
    ];
  });
};

const formatNodeName = (node: TreeNode, formatter: Formatter) => {
  return node.children.length > 0
    ? formatter.dataPath(node.name)
    : formatter.text(node.name);
};

const normalizeTree = (items: Array<TreeItem>) => {
  const roots: Array<TreeNode> = [];

  for (const item of items) {
    if (isString(item)) {
      insertPath(roots, item);
      continue;
    }

    roots.push({
      name: item.name,
      children: normalizeTree(item.children ?? []),
    });
  }

  return roots;
};

const insertPath = (roots: Array<TreeNode>, rawPath: string) => {
  const parts = rawPath.split("/").filter(Boolean);
  let current = roots;

  for (const part of parts) {
    let node = current.find((item) => item.name === part);

    if (node === undefined) {
      node = {
        name: part,
        children: [],
      };
      current.push(node);
    }

    current = node.children;
  }
};
