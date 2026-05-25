import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("utility blocks", () => {
  test("renders unified diff blocks", () => {
    const { logger, stdout } = createLogger({
      scope: "release",
    });

    logger.diff({
      title: "Package diff",
      diff: [
        "diff --git a/package.json b/package.json",
        "--- a/package.json",
        "+++ b/package.json",
        "@@ -1,5 +1,5 @@",
        " {",
        '   "name": "@demo/ui",',
        '-  "version": "0.9.0",',
        '+  "version": "1.0.0",',
        " }",
      ],
    });

    expect(stdout).toEqual([
      "release › ± Package diff",
      "",
      "  diff --git a/package.json b/package.json",
      "  --- a/package.json",
      "  +++ b/package.json",
      "  @@ -1,5 +1,5 @@",
      "   {",
      '     "name": "@demo/ui",',
      '  -  "version": "0.9.0",',
      '  +  "version": "1.0.0",',
      "   }",
    ]);
  });

  test("renders structured diff blocks", () => {
    const { logger, stdout } = createLogger();

    logger.diff({
      title: "Source diff",
      files: [
        {
          path: "src/index.ts",
          hunks: [
            {
              oldStart: 1,
              oldLines: 2,
              newStart: 1,
              newLines: 2,
              lines: [
                { type: "context", content: "export const name = 'demo';" },
                { type: "remove", content: "export const version = '0.9.0';" },
                { type: "add", content: "export const version = '1.0.0';" },
              ],
            },
          ],
        },
      ],
    });

    expect(stdout).toEqual([
      "± Source diff",
      "",
      "  src/index.ts",
      "  @@ -1,2 +1,2 @@",
      "   export const name = 'demo';",
      "  -export const version = '0.9.0';",
      "  +export const version = '1.0.0';",
    ]);
  });

  test("renders empty diff strings as no changes", () => {
    const { logger, stdout } = createLogger();

    logger.diff({
      diff: "",
    });

    expect(stdout).toEqual(["  No changes"]);
  });

  test("renders code blocks", () => {
    const { logger, stdout } = createLogger();

    logger.code({
      title: "Install script",
      language: "bash",
      code: "pnpm install\npnpm build",
    });

    expect(stdout).toEqual([
      "⌘ Install script",
      "",
      "  ┌  bash          ┐",
      "                  ",
      "    pnpm install  ",
      "    pnpm build    ",
      "  └                ┘",
    ]);
  });

  test("renders result blocks", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    logger.result({
      title: ["Published ", logger.package("@demo/ui")],
      status: "success",
      body: ["Registry updated"],
      details: {
        version: logger.version("1.0.0"),
        duration: logger.duration(1320),
      },
    });

    expect(stdout).toEqual([
      "publish › 🏁 Published @demo/ui",
      "  ✓ success",
      "",
      "  Registry updated",
      "",
      "  version   1.0.0",
      "  duration  1.32s",
    ]);
  });
});
