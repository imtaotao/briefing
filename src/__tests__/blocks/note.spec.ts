import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("note block", () => {
  test("renders title and body lines", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    logger.note({
      title: "Next steps",
      body: [["Run ", logger.command("pnpm install")], "Retry publish."],
    });

    expect(stdout).toEqual([
      "publish › 💡 Next steps",
      "Run `pnpm install`",
      "Retry publish.",
    ]);
  });
});
