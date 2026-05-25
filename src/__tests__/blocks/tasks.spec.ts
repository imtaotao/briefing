import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("tasks block", () => {
  test("renders every task status", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    logger.tasks({
      title: "Task report",
      tasks: [
        { title: "Resolve publish plan", status: "success" },
        { title: "Build packages", status: "running" },
        { title: "Verify metadata", status: "pending" },
        { title: "Review metadata", status: "warn" },
        { title: "Publish widgets", status: "error" },
        { title: "Notify subscribers", status: "skipped" },
      ],
    });

    expect(stdout).toEqual([
      "publish › ✅ Task report",
      "  [✓] Resolve publish plan",
      "  […] Build packages",
      "  [○] Verify metadata",
      "  [!] Review metadata",
      "  [✕] Publish widgets",
      "  [-] Notify subscribers",
    ]);
  });
});
