import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("logger tokens", () => {
  test("renders inline tokens without ANSI when colors are disabled", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
      prefix: "auk",
    });

    logger.step([
      "Publish ",
      logger.package("@demo/ui"),
      " from ",
      logger.path("packages/ui"),
      " with ",
      logger.command("pnpm publish"),
      " at ",
      logger.version("1.0.0"),
    ]);

    expect(stdout).toEqual([
      "auk publish › Publish @demo/ui from packages/ui with `pnpm publish` at 1.0.0",
    ]);
  });

  test("renders value tokens in structured rows", () => {
    const { logger, stdout } = createLogger();

    logger.summary({
      package: logger.package("@demo/ui"),
      version: logger.version("1.0.0"),
      dryRun: false,
      duration: logger.duration(1320),
      size: logger.size(1024),
      status: logger.status("ready"),
    });
    logger.file("+", "dist/index.js");
    logger.item(logger.status("ready"));

    expect(stdout).toEqual([
      "  package   @demo/ui",
      "  version   1.0.0",
      "  dryRun    false",
      "  duration  1.32s",
      "  size      1.0 kB",
      "  status    ready",
      "  + dist/index.js",
      "  - ready",
    ]);
  });

  test("formats non-json-safe values without throwing", () => {
    const { logger, stdout } = createLogger();
    const value: { self?: unknown } = {};
    value.self = value;

    logger.item(logger.value(value));

    expect(stdout[0]).toContain("[Circular");
  });
});
