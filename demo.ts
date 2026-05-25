import { sleep } from "aidly";

import { Logger, type TaskItem, type TreeItem } from "./src/index";

const VERSION = "0.1.0-beta.a1b2c3";
const DELAY_MS = 180;

const publishTargets = [
  { name: "@demo/theme", status: "ready" },
  { name: "@demo/ui", status: "ready" },
  { name: "@demo/widgets", status: "skipped" },
] as const;

const readyTargets = publishTargets.filter(
  (target) => target.status === "ready",
);

const publishedPackages = [
  ...publishTargets.map((target) => target.name),
  "@demo/icons",
] as const;

const outputFiles = ["dist/es/index.js", "dist/index.d.ts"] as const;

const taskReport: Array<TaskItem> = [
  { title: "Resolve publish plan", status: "success" },
  { title: "Build packages", status: "running" },
  { title: "Verify package metadata", status: "pending" },
  { title: "Publish @demo/ui", status: "warn" },
  { title: "Publish @demo/widgets", status: "error" },
  { title: "Publish @demo/widgets", status: "skipped" },
];

const tree: Array<TreeItem> = [
  "dist/index.js",
  "dist/index.d.ts",
  "dist/style/index.css",
  {
    name: "packages",
    children: [
      {
        name: "ui",
        children: ["src/index.ts", "src/Button.tsx"],
      },
    ],
  },
];

const logger = new Logger({
  scope: "publish",
  prefix: "auk",
  colors: true,
  verbose: true,
});

const pause = () => sleep(DELAY_MS);

logger.step("Resolve publish plan");

logger.summary({
  title: "Publish plan",
  values: {
    mode: "single-package",
    version: logger.version(VERSION),
    targets: publishTargets.length,
    dryRun: false,
  },
});

logger.newline();

logger.rows({
  title: "Publish targets",
  columns: ["package", "version", "status"],
  rows: publishTargets.map((target) => [
    logger.package(target.name),
    logger.version(VERSION),
    logger.status(target.status),
  ]),
});

logger.newline();

await logger.group("Build phase", async () => {
  const buildTimer = logger.timer();
  const build = logger.child("build");

  build.step("Build packages");

  for (const target of readyTargets) {
    build.item(build.package(target.name));
  }

  for (const file of outputFiles) {
    build.file("+", file);
  }

  await pause();
  build.success(["Build complete in ", build.duration(buildTimer.elapsed())]);
});

logger.newline();

const preflight = logger.child("preflight");

await preflight.withSpinner("Run publish preflight", async (spinner) => {
  for (const target of publishTargets) {
    spinner.text(["Checking ", preflight.package(target.name)]);
    await pause();
  }
});

logger.newline();

const progress = logger.progress("Publishing packages", {
  total: publishedPackages.length,
});

for (const [index, name] of publishedPackages.entries()) {
  progress.update(index + 1, ["Published ", logger.package(name)]);
  await pause();
}

progress.succeed(`Published ${publishedPackages.length} packages`);

logger.newline();

logger.warnOnce("workspace dependency should use workspace:*");
logger.warnOnce("workspace dependency should use workspace:*");

logger.newline();

logger.note({
  title: "Next steps",
  body: [
    ["Run ", logger.command("pnpm install"), " if dependencies changed."],
    ["Retry with ", logger.command("auk publish --dry-run"), "."],
  ],
});

logger.newline();

logger.commandBlock({
  title: "Publish packages",
  description: "Build, preflight, version, and publish selected packages.",
  command: "auk publish --filter @demo/* --version beta",
  options: [
    {
      name: "--filter <name>",
      description: "Select workspace packages by exact name or scope/*.",
    },
    {
      name: "--version <kind>",
      description: "Use patch, minor, major, alpha, beta, or an exact version.",
    },
    {
      name: "--dry-run",
      description: "Run build and pnpm publish --dry-run only.",
    },
  ],
  examples: [
    {
      command: "auk publish --filter @demo/* --version patch",
      description: "Publish all @demo workspace packages with a patch bump.",
    },
    {
      command: "auk publish --dry-run",
      description: "Preview the current package publish flow.",
    },
  ],
  width: 54,
});

logger.newline();

logger.tasks({
  title: "Task report",
  tasks: taskReport,
});

logger.newline();

logger.diff({
  title: "Release diff",
  diff: [
    "diff --git a/package.json b/package.json",
    "--- a/package.json",
    "+++ b/package.json",
    "@@ -1,5 +1,5 @@",
    " {",
    '   "name": "@demo/ui",',
    '-  "version": "0.1.0-beta.old",',
    `+  "version": "${VERSION}",`,
    " }",
  ],
});

logger.newline();

logger.json({
  title: "Package JSON",
  value: {
    name: "@demo/ui",
    version: VERSION,
    exports: {
      ".": "./dist/index.js",
    },
  },
});

logger.newline();

logger.yaml({
  title: "Publish YAML",
  value: {
    packages: readyTargets.map((target) => target.name),
    dryRun: false,
    registry: "https://registry.npmjs.org",
  },
});

logger.newline();

logger.code({
  title: "Publish hook",
  language: "ts",
  code: [
    "const publish = async (name: string) => {",
    "  logger.step(['Publish ', logger.package(name)]);",
    "  await run('pnpm publish --access public');",
    "};",
  ],
});

logger.newline();

logger.tree({
  title: "Output files",
  tree,
});

logger.newline();

logger.urls({
  title: "Release links",
  urls: [
    `https://example.com/releases/${VERSION}`,
    {
      label: "Registry",
      url: "https://registry.npmjs.org/@demo/ui",
    },
    {
      label: "Documentation",
      url: "https://example.com/docs/publish",
    },
  ],
});

logger.newline();

logger.error([
  "Publish failed for ",
  logger.package("@demo/widgets"),
  " at ",
  logger.path("packages/widgets"),
]);

logger.error(new Error("Invalid package manifest"));

logger.newline();

logger.debug("Resolved publish plan", {
  packages: readyTargets.map((target) => target.name),
});

logger.newline();

logger.result({
  title: ["Publish summary for ", logger.package("@demo/ui")],
  status: "warn",
  body: [
    [
      "Published ",
      logger.package("@demo/theme"),
      " and ",
      logger.package("@demo/ui"),
      ".",
    ],
    [
      "Skipped ",
      logger.package("@demo/widgets"),
      " until manifest errors are fixed.",
    ],
  ],
  details: {
    version: logger.version(VERSION),
    published: readyTargets.length,
    failed: 1,
    duration: logger.duration(2380),
  },
});
