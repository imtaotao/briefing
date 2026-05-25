import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("summary block", () => {
  test("renders aligned values", () => {
    const { logger, stdout } = createLogger();

    logger.summary({
      package: logger.package("@demo/ui"),
      version: logger.version("1.0.0"),
      dryRun: false,
    });

    expect(stdout).toEqual([
      "  package  @demo/ui",
      "  version  1.0.0",
      "  dryRun   false",
    ]);
  });

  test("supports title, width, and indentation", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    logger.summary({
      title: "Publish plan",
      indent: 4,
      width: 20,
      values: {
        mode: "single-package",
      },
    });

    expect(stdout).toEqual([
      "    publish › 📋 Publish plan",
      "",
      "      mode                  single-package",
    ]);
  });

  test("aligns wide keys by terminal width", () => {
    const { logger, stdout } = createLogger();

    logger.summary({
      values: {
        包名: logger.package("@demo/ui"),
        version: logger.version("1.0.0"),
      },
    });

    expect(stdout).toEqual(["  包名     @demo/ui", "  version  1.0.0"]);
  });
});
