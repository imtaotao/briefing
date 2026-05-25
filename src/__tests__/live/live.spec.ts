import { describe, expect, test } from "vitest";

import { Logger } from "../../index";
import { createLogger, createMemorySink } from "../helpers";

describe("live output", () => {
  test("falls back spinner and progress to final stable logs for custom sinks", async () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    await logger.withSpinner("Run preflight", async (spinner) => {
      spinner.text("Checking package");
    });

    const progress = logger.progress("Publishing packages", { total: 2 });
    progress.update(1, "Published @demo/theme");
    progress.succeed("Published 2 packages");

    expect(stdout).toEqual([
      "publish › Run preflight",
      "publish › Published 2 packages",
    ]);
  });

  test("uses explicit liveLine capability from a custom sink", () => {
    const output = createMemorySink(true);
    const liveOutput: Array<string> = [];
    const logger = new Logger({
      colors: false,
      sink: {
        ...output.sink,
        liveLine: {
          update: (message) => liveOutput.push(`update:${message}`),
          clear: () => liveOutput.push("clear"),
          done: () => liveOutput.push("done"),
        },
      },
    });

    const progress = logger.progress("Publishing packages", { total: 2 });
    progress.update(1, "Published @demo/theme");
    progress.succeed("Published 1 package");

    expect(output.stdout).toEqual(["Published 1 package"]);
    expect(liveOutput).toContain("clear");
    expect(liveOutput).toContain("done");
    expect(liveOutput.some((line) => line.startsWith("update:"))).toBe(true);
  });
});
