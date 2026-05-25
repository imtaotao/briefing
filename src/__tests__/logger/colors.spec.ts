import { describe, expect, test } from "vitest";

import type { ColorPalette } from "../../index";
import { createLogger } from "../helpers";
import { stripAnsi } from "../helpers";

describe("color palette", () => {
  test("exposes the logger color palette", () => {
    const { logger } = createLogger({
      colors: true,
    });
    const colors: ColorPalette = logger.colors;

    expect(stripAnsi(colors.green("ready"))).toBe("ready");
    expect(stripAnsi(colors.hex("#87b87f")("added"))).toBe("added");
    expect(stripAnsi(colors.rgb(214, 112, 112)("removed"))).toBe("removed");
  });

  test("can disable colors for stable external output", () => {
    const { logger } = createLogger({
      colors: false,
    });

    expect(logger.colors.green("ready")).toBe("ready");
    expect(logger.colors.bold("ready")).toBe("ready");
    expect(logger.colors.rgb(214, 112, 112)("removed")).toBe("removed");
  });
});
