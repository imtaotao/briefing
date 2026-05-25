# Contributing Guide

This document is for contributors who implement and maintain the logger. For the original product and API design background, see `docs/logger-design.md`; this guide focuses on the current code structure, implementation boundaries, code style, and testing conventions.

## Project Scope

This package is a lightweight terminal logger for CLIs, build tools, and release tools. It is not a general-purpose terminal UI framework, and it is not just a thin `console.log` wrapper.

Core goals:

- Stable output that is easy to test and snapshot.
- Clear visual hierarchy without excessive color.
- A generic API that is not tied to a specific product or project name.
- Automatic fallback to stable logs in non-TTY, CI, and custom sink environments.
- Special components carry scope only on their title; content areas stay clean.

## Architecture Overview

The implementation is split into four layers:

1. Public API: `src/index.ts` and `src/logger.ts`
2. Formatting layer: `src/formatter.ts`, `src/tokens.ts`, `src/highlight.ts`
3. Component rendering layer: `src/blocks/*`
4. Live output layer: `src/live/*`

`Logger` is responsible for organizing the user-facing API, normalizing input, selecting the output stream, and writing rendered lines to the sink. Presentation details should live in the formatter, tokens, or block renderers whenever possible.

## File Layout

```text
src/
  index.ts                 public package entry
  logger.ts                Logger class and input normalization
  types.ts                 public types
  formatter.ts             scope, level, debug, and base text formatting
  tokens.ts                package/path/command/version token rendering
  highlight.ts             lazy Shiki syntax highlighting
  normalize.ts             shared input normalization helpers
  sink.ts                  default sink and TTY/CI checks
  blocks/
    title.ts               block title icons and scoped title rendering
    summary.ts             summary component
    rows.ts                rows component
    commandBlock.ts        commandBlock component
    note.ts                note component
    tasks.ts               tasks component
    code.ts                code frame component
    data.ts                json/yaml components
    diff.ts                unified and structured diff component
    result.ts              result component
    tree.ts                tree component
    urls.ts                urls component
  live/
    liveLine.ts            log-update wrapper
    spinner.ts             spinner live/fallback implementation
    progress.ts            progress live/fallback implementation
  utils/
    stringWidth.ts         string width helpers
    timer.ts               timer helper
  __tests__/
    helpers.ts             shared test helpers
    logger/                Logger and token tests
    blocks/                block component tests
    live/                  live fallback tests
```

Do not add a `src/logger/` directory layer again. This package is already the logger package, so the source layout should stay flat.

## Public API Conventions

The recommended constructor style is options-first:

```ts
new Logger({
  scope: "publish",
  prefix: "auk",
  colors: true,
});
```

Basic log methods accept multiple content arguments. Preserve single-array
compatibility when changing composition behavior, and keep `debug(content, meta)`
unambiguous because its second argument is diagnostic metadata.

When touching message composition, preserve these invariants:

- `warnOnce()` dedupes by rendered stable content, including tokens.
- Rest arguments and the single-array composition form should produce the same
  rendered text and dedupe key.
- `Error` values must render as readable messages whether passed alone, inside a
  content array, or as one of several content arguments.

When adding an API, consider:

- Whether it belongs to the core responsibility of a logger.
- Whether it can produce stable output in non-TTY environments.
- Whether `colors: false` produces predictable text.
- Whether it needs a public type exported from `src/types.ts`.
- Whether it should be demonstrated in `demo.ts`.
- Whether its public options should be modeled as a discriminated or mutually
  exclusive union instead of optional fields that can conflict.

## Scope and Content Areas

The responsibility of scope is to identify the main logging context, such as `publish ›`.

Conventions:

- Basic log lines may carry scope.
- Block titles may carry scope.
- Block content areas do not carry scope by default.
- `summary`, `rows`, `tasks`, `json`, `yaml`, `code`, `diff`, `tree`, and `urls` content defaults to a 2-space indent.
- `commandBlock` titles are outside the box; the boxed content does not carry scope.
- `debug` uses a distinct diagnostic marker and does not add an additional scope badge.
- `debug` metadata is a bounded preview. Do not fully expand arbitrary objects by default.

Avoid letting scope dominate content. Scope should help locate output, not compete with the main message.

## Token Conventions

Package names, paths, commands, versions, URLs, and similar inline entities are not parsed automatically. Callers should use explicit tokens:

```ts
logger.step([
  "Publish ",
  logger.package("@demo/ui"),
  " with ",
  logger.command("pnpm publish"),
]);
```

Reasons:

- Automatic parsing is easy to get wrong.
- Explicit tokens are more controllable.
- Test output stays more stable.

When adding a token, update all of the following:

- `LoggerTokenType`
- The helper method on `Logger`
- Rendering logic in `tokens.ts`
- Token unit tests

## Block Implementation Conventions

Each block lives in `src/blocks/<name>.ts` and exposes a `renderXxx()` function that returns `Array<string>`.

Recommended shape:

```ts
export function renderXxx(block: XxxBlock, formatter: Formatter) {
  // normalize local layout
  // render title
  // render content lines
}
```

Implementation notes:

- Renderers do not write directly to stdout or stderr.
- Renderers do not read global process state, except for display capability checks such as Unicode support.
- Renderers should not know about the `Logger` class.
- Use `string-width` for width calculations; do not use `value.length` for table alignment.
- Prefer mature libraries for complex formats. Code highlighting is handled by lazy Shiki initialization, and YAML stringify is handled by `yaml`.
- Keep `json` and `yaml` rendering built on the shared code frame instead of duplicating block chrome.
- Keep `diff` input modes unambiguous. Raw unified diff text and structured file entries should be modeled as mutually exclusive API shapes.
- Block title icons are managed centrally in `blocks/title.ts`.

## Live Output Conventions

Live output is enabled when a sink provides a `liveLine` capability. The default sink provides `liveLine` only in a TTY and non-CI environment; custom sinks must provide `liveLine` explicitly.

These environments must fall back to stable logs:

- Non-TTY
- CI
- Custom sink without an explicit `liveLine` capability

`src/live/liveLine.ts` wraps `log-update` for the default sink. `spinner` and `progress` should not depend on `log-update` directly; they should only use `sink.liveLine` when that capability is present. Any new live capability should use the `LiveLine` abstraction.

`progress` currently uses a conservative bar-width estimate based on `sink.columns`. If more components need column-aware wrapping or truncation, introduce a shared terminal layout helper instead of scattering width heuristics across blocks.

Live behavior must ensure:

- `stop()`, `succeed()`, `fail()`, and `warn()` are idempotent.
- Timers are always cleaned up.
- Fallback behavior is tested.
- Animation frames are not written into test snapshots.

## Code Style

The project uses TypeScript ESM.

Conventions:

- Use `pnpm`.
- Build with `auklet` through `pnpm run build`.
- Do not introduce a monorepo structure.
- Do not add an `examples/` directory; demos live in `demo.ts`.
- Source code defaults to ASCII. Existing UI characters and emoji are part of terminal presentation and may be kept.
- Public types live in `src/types.ts`.
- Exported top-level functions use `function` declarations.
- Non-exported ordinary functions use arrow function expressions.
- Function and method return types are inferred by default. Add explicit return types only when omission would cause an error or lose important semantics, such as type guards.
- Prefer `null` for explicit internal empty states when both `null` and `undefined` are viable. Keep `undefined` for TypeScript optional parameters and optional object properties.
- Avoid unrelated refactors.
- Do not mix business-specific copy into renderers.
- Public API changes must update tests and `demo.ts`.

Format:

```bash
pnpm run format
```

Typecheck:

```bash
pnpm run typecheck
```

Test:

```bash
pnpm run test
```

Build:

```bash
pnpm run build
```

## Testing Conventions

Tests should verify public behavior, not lock down every internal function.

Directory convention:

```text
src/__tests__/
  helpers.ts
  logger/
    logger.spec.ts
    tokens.spec.ts
  blocks/
    summary.spec.ts
    rows.spec.ts
    commandBlock.spec.ts
    tasks.spec.ts
    data.spec.ts
    tree.spec.ts
    urls.spec.ts
  live/
    live.spec.ts
```

Test helpers:

- `createMemorySink()`: collects stdout and stderr.
- `createLogger()`: creates a logger with `colors: false` by default.
- `stripAnsi()`: strips ANSI codes when verifying colored output.

Test style:

- Most tests use `colors: false` for stable snapshots.
- Colored output tests should verify key behavior only, such as unchanged text after stripping ANSI.
- One spec should focus on one module or component.
- Expected output should align with actual terminal lines and remain readable.
- Do not repeat hand-written logger/sink setup across tests.
- Live behavior should primarily test fallback behavior, not real terminal animation.
- Add boundary tests for ambiguous or empty public inputs, such as empty diff
  content and large debug metadata.

When adding a block, add at least:

- Default rendering test.
- Title/scope or indent test.
- Empty state or boundary input test, if supported.
- Demo coverage if the capability is user-facing.

## Dependency Principles

Dependencies should serve a clear capability. Avoid adding a heavy package for a small presentation detail.

Current key dependencies:

- `chalk`: colors and public `logger.colors` palette.
- `shiki`: code, JSON, YAML, and supported language syntax highlighting.
- `string-width`: terminal width calculation.
- `is-unicode-supported`: emoji/unicode fallback.
- `ci-info`: CI environment detection.
- `log-update`: TTY single-line live refresh.
- `yaml`: YAML stringify.

Before adding a dependency, confirm:

- Whether it is a runtime dependency or a devDependency.
- Whether it affects package size or install complexity.
- Whether it works reliably in a Node 22 ESM project.
- Whether it has test coverage.

## Pre-commit Checks

Run at least:

```bash
pnpm run format
pnpm run typecheck
pnpm run test
```

If a change affects build output or exports, also run:

```bash
pnpm run build
```

If a change affects visual output, run:

```bash
pnpm run demo
```

`demo.ts` is for manual visual inspection. It is not a replacement for tests.
