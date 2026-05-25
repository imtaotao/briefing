import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("group", () => {
  test("renders group titles and returns callback values", async () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    const syncResult = logger.group("Build", () => {
      logger.step("Compile packages");
      return 1;
    });
    const asyncResult = await logger.group(
      { title: "Publish", indent: 2 },
      async () => {
        logger.step("Upload packages");
        return 2;
      },
    );

    expect(syncResult).toBe(1);
    expect(asyncResult).toBe(2);
    expect(stdout).toEqual([
      "publish › ▶️ Build",
      "publish › Compile packages",
      "  publish › ▶️ Publish",
      "publish › Upload packages",
    ]);
  });
});
