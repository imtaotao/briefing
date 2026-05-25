import { describe, expect, test } from "vitest";

import { createLogger, stripAnsi } from "../helpers";

describe("data blocks", () => {
  test("renders json and yaml blocks", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    logger.json({
      title: "Package JSON",
      value: {
        name: "@demo/ui",
        private: false,
      },
    });
    logger.yaml({
      title: "Package YAML",
      value: {
        packages: ["@demo/theme", "@demo/ui"],
        dryRun: true,
      },
    });

    expect(stdout).toEqual([
      "publish › 🧾 Package JSON",
      "",
      "  ┌  json                   ┐",
      "                           ",
      "    {                      ",
      '      "name": "@demo/ui",  ',
      '      "private": false     ',
      "    }                      ",
      "  └                         ┘",
      "publish › 📝 Package YAML",
      "",
      "  ┌  yaml               ┐",
      "                       ",
      "    packages:          ",
      '      - "@demo/theme"  ',
      '      - "@demo/ui"     ',
      "    dryRun: true       ",
      "  └                     ┘",
    ]);
  });

  test("keeps colored json text stable after stripping ANSI", () => {
    const { logger, stdout } = createLogger({
      colors: true,
    });

    logger.json({
      title: "Package JSON",
      value: {
        name: "@demo/ui",
        version: "0.1.0-beta.a1b2c3",
        private: false,
        exports: {
          ".": "./dist/index.js",
        },
      },
    });

    const colored = stdout.join("\n");

    expect(colored).not.toContain("\u001b[\u001b[");
    expect(stripAnsi(colored).split("\n")).toEqual([
      "🧾 Package JSON",
      "",
      "  ┌  json                               ┐",
      "                                       ",
      "    {                                  ",
      '      "name": "@demo/ui",              ',
      '      "version": "0.1.0-beta.a1b2c3",  ',
      '      "private": false,                ',
      '      "exports": {                     ',
      '        ".": "./dist/index.js"         ',
      "      }                                ",
      "    }                                  ",
      "  └                                     ┘",
    ]);
  });

  test("renders circular values without throwing", () => {
    const { logger, stdout } = createLogger();
    const value: { self?: unknown } = {};
    value.self = value;

    logger.json({
      value,
    });
    logger.yaml({
      value,
    });

    expect(stdout.join("\n")).toContain("[Circular");
  });
});
