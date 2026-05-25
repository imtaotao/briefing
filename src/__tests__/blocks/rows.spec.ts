import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("rows block", () => {
  test("renders aligned table rows", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    logger.rows({
      title: "Targets",
      columns: ["package", "version", "status"],
      rows: [
        [logger.package("@demo/theme"), logger.version("1.0.0"), "ready"],
        [logger.package("@demo/ui"), logger.version("1.0.0"), "skipped"],
      ],
    });

    expect(stdout).toEqual([
      "publish › 📦 Targets",
      "",
      "  package      version  status",
      "  @demo/theme  1.0.0    ready",
      "  @demo/ui     1.0.0    skipped",
    ]);
  });

  test("renders configured empty content", () => {
    const { logger, stdout } = createLogger();

    logger.rows({
      title: "Targets",
      empty: "No packages",
      rows: [],
    });

    expect(stdout).toEqual(["📦 Targets", "", "  No packages"]);
  });
});
