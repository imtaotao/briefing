import { isString } from "aidly";
import { Chalk, type ChalkInstance } from "chalk";

import { renderCodeBlock } from "./blocks/code";
import { renderCommandBlock } from "./blocks/commandBlock";
import { renderJsonBlock, renderYamlBlock } from "./blocks/data";
import { renderDiffBlock } from "./blocks/diff";
import { renderGroupTitle } from "./blocks/group";
import { renderNote } from "./blocks/note";
import { renderResultBlock } from "./blocks/result";
import { renderRows } from "./blocks/rows";
import { renderSummary } from "./blocks/summary";
import { renderTasks } from "./blocks/tasks";
import { renderTreeBlock } from "./blocks/tree";
import { renderUrlsBlock } from "./blocks/urls";
import { Formatter } from "./formatter";
import { createProgress } from "./live/progress";
import { createSpinner } from "./live/spinner";
import {
  normalizeDataBlock,
  normalizeGroupBlock,
  normalizeOptions,
  normalizeSummaryBlock,
  normalizeTasksBlock,
} from "./normalize";
import { createToken } from "./tokens";
import type {
  CodeBlock,
  CommandBlock,
  DataBlock,
  DiffBlock,
  GroupBlock,
  LoggerOptions,
  LoggerSink,
  LoggerToken,
  LogContent,
  LogLevel,
  LogValue,
  NoteBlock,
  ResultBlock,
  RowsBlock,
  Spinner,
  SummaryBlock,
  TaskItem,
  TasksBlock,
  TreeBlock,
  UrlsBlock,
} from "./types";
import { createTimer } from "./utils/timer";

export type ColorPalette = ChalkInstance;

type NormalizedLoggerOptions = {
  prefix: string;
  colors: boolean;
  silent: boolean;
  verbose: boolean;
  sink: LoggerSink;
};

export class Logger {
  readonly colors: ColorPalette;

  private readonly rootScope: string;
  private readonly childScopes: Array<string>;
  private readonly options: NormalizedLoggerOptions;
  private readonly warnedMessages: Set<string>;
  private readonly formatter: Formatter;

  constructor(options: LoggerOptions = {}) {
    const normalizedOptions = normalizeOptions(options);
    this.rootScope = options.scope ?? "";
    this.childScopes = [];
    this.options = normalizedOptions;
    this.warnedMessages = new Set();
    this.colors = new Chalk({ level: this.options.colors ? 3 : 0 });
    this.formatter = this.createFormatter();
  }

  child(scope: string) {
    const child = new Logger({
      ...this.options,
      scope: this.rootScope,
    });
    child.childScopes.push(...this.childScopes, scope);
    child.warnedMessages.clear();

    for (const message of this.warnedMessages) {
      child.warnedMessages.add(message);
    }
    return child;
  }

  log(...content: Array<LogValue>) {
    this.write("log", normalizeLogArgs(content));
  }

  info(...content: Array<LogValue>) {
    this.write("info", normalizeLogArgs(content));
  }

  success(...content: Array<LogValue>) {
    this.write("success", normalizeLogArgs(content));
  }

  warn(...content: Array<LogValue>) {
    this.write("warn", normalizeLogArgs(content));
  }

  error(...content: Array<LogValue>) {
    this.write("error", normalizeLogArgs(content));
  }

  debug(content: LogContent, meta?: unknown) {
    if (!this.options.verbose) return;
    this.writeLines(this.formatter.debugLines(content, meta));
  }

  raw(message: string, stream: "stdout" | "stderr" = "stdout") {
    if (this.options.silent) return;
    this.options.sink[stream](message);
  }

  newline(count = 1) {
    const lines = Math.max(0, Math.floor(count));

    for (let index = 0; index < lines; index += 1) {
      this.raw("");
    }
  }

  step(...content: Array<LogValue>) {
    this.info(...content);
  }

  item(...content: Array<LogValue>) {
    this.raw(`  - ${this.formatter.content(normalizeLogArgs(content))}`);
  }

  file(action: string, file: string | LoggerToken) {
    this.raw(
      `  ${action} ${this.formatter.content(isString(file) ? this.path(file) : file)}`,
    );
  }

  empty(...content: Array<LogValue>) {
    this.raw(`  ${this.formatter.content(normalizeLogArgs(content))}`);
  }

  summary(valuesOrBlock: Record<string, LogValue> | SummaryBlock) {
    this.writeLines(
      renderSummary(normalizeSummaryBlock(valuesOrBlock), this.formatter),
    );
  }

  rows(block: RowsBlock) {
    this.writeLines(renderRows(block, this.formatter));
  }

  commandBlock(block: CommandBlock) {
    this.writeLines(renderCommandBlock(block, this.formatter));
  }

  code(block: CodeBlock) {
    this.writeLines(renderCodeBlock(block, this.formatter));
  }

  diff(block: DiffBlock) {
    this.writeLines(renderDiffBlock(block, this.formatter));
  }

  result(block: ResultBlock) {
    this.writeLines(renderResultBlock(block, this.formatter));
  }

  note(block: NoteBlock) {
    this.writeLines(renderNote(block, this.formatter));
  }

  tasks(tasksOrBlock: Array<TaskItem> | TasksBlock) {
    this.writeLines(
      renderTasks(
        normalizeTasksBlock(tasksOrBlock),
        this.formatter,
        this.colors,
      ),
    );
  }

  json(valueOrBlock: unknown | DataBlock) {
    this.writeLines(
      renderJsonBlock(normalizeDataBlock(valueOrBlock), this.formatter),
    );
  }

  yaml(valueOrBlock: unknown | DataBlock) {
    this.writeLines(
      renderYamlBlock(normalizeDataBlock(valueOrBlock), this.formatter),
    );
  }

  yml(valueOrBlock: unknown | DataBlock) {
    this.yaml(valueOrBlock);
  }

  tree(block: TreeBlock) {
    this.writeLines(renderTreeBlock(block, this.formatter));
  }

  urls(block: UrlsBlock) {
    this.writeLines(renderUrlsBlock(block, this.formatter));
  }

  group<T>(
    titleOrBlock: LogContent | GroupBlock,
    callback: () => Promise<T> | T,
  ) {
    this.raw(
      renderGroupTitle(normalizeGroupBlock(titleOrBlock), this.formatter),
    );
    return callback();
  }

  spinner(content: LogContent) {
    return createSpinner({
      content,
      formatter: this.formatter,
      sink: this.options.sink,
      liveLine: this.createLiveLine(),
      write: (level, value) => this.write(level, value),
    });
  }

  async withSpinner<T>(
    content: LogContent,
    callback: (spinner: Spinner) => Promise<T> | T,
  ) {
    const spinner = this.spinner(content);
    let completed = false;
    const wrappedSpinner: Spinner = {
      start: () => spinner.start(),
      text: (value) => spinner.text(value),
      succeed: (value) => {
        completed = true;
        spinner.succeed(value);
      },
      warn: (value) => {
        completed = true;
        spinner.warn(value);
      },
      fail: (value) => {
        completed = true;
        spinner.fail(value);
      },
      stop: () => {
        completed = true;
        spinner.stop();
      },
    };

    spinner.start();

    try {
      const result = await callback(wrappedSpinner);

      if (!completed) {
        spinner.succeed(content);
      }
      return result;
    } catch (error) {
      if (!completed) {
        spinner.fail(content);
      }
      throw error;
    }
  }

  progress(content: LogContent, options: { total: number }) {
    return createProgress({
      content,
      total: options.total,
      formatter: this.formatter,
      colors: this.colors,
      sink: this.options.sink,
      liveLine: this.createLiveLine(),
      write: (level, value) => this.write(level, value),
    });
  }

  timer() {
    return createTimer();
  }

  async time<T>(content: LogContent, callback: () => Promise<T> | T) {
    const timer = this.timer();
    this.step(content);

    try {
      const result = await callback();
      this.success(["Done in ", this.duration(timer.elapsed())]);
      return result;
    } catch (error) {
      this.error(["Failed after ", this.duration(timer.elapsed())]);
      throw error;
    }
  }

  warnOnce(...content: Array<LogValue>) {
    const normalizedContent = normalizeLogArgs(content);
    const key = this.formatter.content(normalizedContent);

    if (this.warnedMessages.has(key)) {
      return;
    }
    this.warnedMessages.add(key);
    this.warn(normalizedContent);
  }

  package(value: string) {
    return createToken("package", value);
  }

  path(value: string) {
    return createToken("path", value);
  }

  command(value: string) {
    return createToken("command", value);
  }

  version(value: string) {
    return createToken("version", value);
  }

  value(value: unknown) {
    return createToken("value", value);
  }

  url(value: string) {
    return createToken("url", value);
  }

  duration(value: number) {
    return createToken("duration", value);
  }

  size(value: number) {
    return createToken("size", value);
  }

  status(value: string) {
    return createToken("status", value);
  }

  private write(level: LogLevel, content: LogContent) {
    if (this.options.silent) return;
    const stream = level === "warn" || level === "error" ? "stderr" : "stdout";
    this.options.sink[stream](this.formatter.line(level, content));
  }

  private writeLines(lines: Array<string>) {
    for (const line of lines) {
      this.raw(line);
    }
  }

  private createFormatter() {
    return new Formatter({
      prefix: this.options.prefix,
      scope: this.rootScope,
      childScopes: this.childScopes,
      colors: this.options.colors,
      verbose: this.options.verbose,
      palette: this.colors,
    });
  }

  private createLiveLine() {
    return this.options.sink.liveLine ?? null;
  }
}

const normalizeLogArgs = (content: Array<LogValue>): LogContent => {
  return content.length === 1 ? content[0] : content;
};
