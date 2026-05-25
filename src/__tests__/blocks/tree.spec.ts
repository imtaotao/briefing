import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("tree block", () => {
  test("renders nested file paths", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    logger.tree({
      title: "Output files",
      tree: [
        "dist/index.js",
        "dist/index.d.ts",
        {
          name: "packages",
          children: [{ name: "ui", children: ["src/index.ts"] }],
        },
      ],
    });

    expect(stdout).toEqual([
      "publish › 🌲 Output files",
      "",
      "  ├─ dist",
      "  │  ├─ index.js",
      "  │  └─ index.d.ts",
      "  └─ packages",
      "     └─ ui",
      "        └─ src",
      "           └─ index.ts",
    ]);
  });
});
