import { describe, expect, test } from "vitest";

import { createLogger } from "../helpers";

describe("Logger", () => {
  test("formats scope, prefix, and child scopes", () => {
    const { logger, stdout } = createLogger({
      scope: "publish",
      prefix: "auk",
    });

    logger.child("preflight").child("pack").step("Run publish plan");

    expect(stdout).toEqual(["auk publish › preflight pack Run publish plan"]);
  });

  test("routes warn and error to stderr", () => {
    const { logger, stdout, stderr } = createLogger({
      scope: "build",
    });

    logger.log("plain");
    logger.success("done");
    logger.warn("careful");
    logger.error("failed");

    expect(stdout).toEqual(["build › plain", "build › done"]);
    expect(stderr).toEqual(["build › careful", "build › failed"]);
  });

  test("accepts multiple content arguments", () => {
    const { logger, stdout, stderr } = createLogger({
      scope: "publish",
    });

    logger.info(
      "Publish ",
      logger.package("@demo/ui"),
      " from ",
      logger.path("packages/ui"),
    );
    logger.item("Version ", logger.version("1.0.0"));
    logger.empty("Command ", logger.command("pnpm publish"));
    logger.warnOnce("Retry ", logger.command("pnpm publish --dry-run"));
    logger.warnOnce("Retry ", logger.command("pnpm publish --dry-run"));

    expect(stdout).toEqual([
      "publish › Publish @demo/ui from packages/ui",
      "  - Version 1.0.0",
      "  Command `pnpm publish`",
    ]);
    expect(stderr).toEqual(["publish › Retry `pnpm publish --dry-run`"]);
  });

  test("supports explicit newline counts", () => {
    const { logger, stdout } = createLogger();

    logger.log("before");
    logger.newline(2);
    logger.log("after");

    expect(stdout).toEqual(["before", "", "", "after"]);
  });

  test("honors silent and verbose debug options", () => {
    const silent = createLogger({
      scope: "quiet",
      silent: true,
    });
    silent.logger.error("hidden");
    expect(silent.stdout).toEqual([]);
    expect(silent.stderr).toEqual([]);

    const normal = createLogger({
      scope: "debug",
    });
    normal.logger.debug("hidden");
    expect(normal.stdout).toEqual([]);

    const verbose = createLogger({
      scope: "debug",
      verbose: true,
    });
    verbose.logger.debug("visible", new Map([["mode", "test"]]));
    expect(verbose.stdout).toEqual([
      "▌ DEBUG visible",
      "  ↳ Map(1) { 'mode' => 'test' }",
    ]);
  });

  test("keeps debug metadata bounded", () => {
    const { logger, stdout } = createLogger({
      verbose: true,
    });

    logger.debug("large payload", {
      items: Array.from({ length: 25 }, (_, index) => index),
      nested: { a: { b: { c: { d: { e: "hidden" } } } } },
    });

    const output = stdout.join("\n");

    expect(output).toContain("... 5 more items");
    expect(output).toContain("[Object]");
    expect(output).not.toContain("hidden");
  });

  test("deduplicates warnOnce output", () => {
    const { logger, stderr } = createLogger({
      scope: "publish",
    });

    logger.warnOnce("workspace dependency should use workspace:*");
    logger.warnOnce("workspace dependency should use workspace:*");
    logger.warnOnce("package ", logger.package("@a/b"));
    logger.warnOnce(["package ", logger.package("@a/b")]);

    expect(stderr).toEqual([
      "publish › workspace dependency should use workspace:*",
      "publish › package @a/b",
    ]);
  });

  test("renders errors and unknown objects", () => {
    const normal = createLogger({
      scope: "build",
    });

    normal.logger.error(new Error("Cannot resolve entry"));
    normal.logger.error(["failed: ", new Error("Cannot publish package")]);
    normal.logger.error("failed: ", new Error("Cannot upload artifact"));
    normal.logger.warn({ package: "@demo/ui", retries: 2 });

    expect(normal.stderr).toEqual([
      "build › Cannot resolve entry",
      "build › failed: Cannot publish package",
      "build › failed: Cannot upload artifact",
      "build › { package: '@demo/ui', retries: 2 }",
    ]);
    expect(normal.stdout).toEqual([]);

    const verbose = createLogger({
      scope: "build",
      verbose: true,
    });

    verbose.logger.error(new Error("Cannot resolve entry"));

    expect(verbose.stderr[0]).toContain("build › Error: Cannot resolve entry");
    expect(verbose.stderr[0]).toContain("at ");
  });
});
