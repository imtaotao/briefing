import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("urls block", () => {
  test("renders raw and labeled urls", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
    });

    logger.urls({
      title: "Release links",
      urls: [
        "https://example.com",
        {
          label: "Registry",
          url: "https://registry.npmjs.org/@demo/ui",
        },
      ],
    });

    expect(stdout).toEqual([
      "publish › 🔗 Release links",
      "",
      "  https://example.com",
      "  Registry  https://registry.npmjs.org/@demo/ui",
    ]);
  });
});
