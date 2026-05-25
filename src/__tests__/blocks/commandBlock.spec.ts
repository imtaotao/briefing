import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("commandBlock", () => {
  test("renders command, options, and examples", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    logger.commandBlock({
      title: "Publish packages",
      description: "Build and publish selected packages.",
      command: "auk publish --dry-run",
      options: [
        {
          name: "--dry-run",
          description: "Preview publish only.",
        },
      ],
      examples: [
        {
          command: "auk publish --filter @demo/*",
          description: "Publish matching packages.",
        },
        {
          command: "auk publish --dry-run",
          description: "Preview publish flow.",
        },
      ],
      width: 54,
    });

    expect(stdout).toEqual([
      "publish › 💻 Publish packages",
      "",
      "┌──────────────────────────────────────────────────────┐",
      "  Build and publish selected packages.",
      "  $ `auk publish --dry-run`",
      "",
      "  Options",
      "  --dry-run    Preview publish only.",
      "",
      "  Examples",
      "  $ `auk publish --filter @demo/*`",
      "    Publish matching packages.",
      "",
      "  $ `auk publish --dry-run`",
      "    Preview publish flow.",
      "└──────────────────────────────────────────────────────┘",
    ]);
  });

  test("wraps content to the configured width", () => {
    const { logger, stdout } = createLogger();

    logger.commandBlock({
      title: "Publish packages",
      description: "Build and publish selected packages.",
      command: "auk publish --dry-run",
      width: 20,
    });

    expect(stdout).toEqual([
      "💻 Publish packages",
      "",
      "┌────────────────────┐",
      "  Build and publish",
      "  selected packages.",
      "  $ `auk publish",
      "  --dry-run`",
      "└────────────────────┘",
    ]);
  });
});
