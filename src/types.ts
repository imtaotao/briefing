export type LoggerLiveLine = {
  update(message: string): void;
  done(): void;
  clear(): void;
};

export type LoggerSink = {
  stdout(message: string): void;
  stderr(message: string): void;
  isTTY?: boolean;
  columns?: number;
  liveLine?: LoggerLiveLine;
};

export type LoggerOptions = {
  scope?: string;
  prefix?: string;
  colors?: boolean;
  silent?: boolean;
  verbose?: boolean;
  sink?: LoggerSink;
};

export type LoggerTokenType =
  | "package"
  | "path"
  | "command"
  | "version"
  | "value"
  | "url"
  | "duration"
  | "size"
  | "status";

export type LoggerToken = {
  type: LoggerTokenType;
  value: unknown;
};

export type LogPrimitive =
  | string
  | number
  | boolean
  | bigint
  | symbol
  | null
  | undefined;
export type LogValue = unknown;
export type LogContent = LogValue | Array<LogValue>;

export type NoteBlock = {
  title?: LogContent;
  body: Array<LogContent>;
};

export type CommandBlockOption = {
  name: string;
  description: LogContent;
};

export type CommandBlockExample = {
  command: string;
  description?: LogContent;
};

export type CommandBlock = {
  title: LogContent;
  description?: LogContent;
  command: string;
  options?: Array<CommandBlockOption>;
  examples?: Array<CommandBlockExample>;
  indent?: number;
  width?: number;
};

export type CodeBlock = {
  title?: LogContent;
  language?: string;
  code: string | Array<string>;
  indent?: number;
};

export type DiffLine =
  | {
      type: "add";
      content: string;
    }
  | {
      type: "remove";
      content: string;
    }
  | {
      type: "context";
      content: string;
    };

export type DiffHunk = {
  header?: string;
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  lines: Array<DiffLine>;
};

export type DiffFile = {
  path: string;
  oldPath?: string;
  hunks: Array<DiffHunk>;
};

type DiffBlockBase = {
  title?: LogContent;
  indent?: number;
};

export type DiffBlock =
  | (DiffBlockBase & {
      diff: string | Array<string>;
      files?: never;
    })
  | (DiffBlockBase & {
      files: Array<DiffFile>;
      diff?: never;
    })
  | (DiffBlockBase & {
      diff?: never;
      files?: never;
    });

export type RowsBlock = {
  title?: LogContent;
  columns?: Array<LogContent>;
  rows: Array<Array<LogContent>>;
  indent?: number;
  gap?: number;
  empty?: LogContent;
};

export type SummaryBlock = {
  title?: LogContent;
  values: Record<string, LogValue>;
  indent?: number;
  width?: number;
};

export type TaskStatus =
  | "pending"
  | "running"
  | "success"
  | "warn"
  | "error"
  | "skipped";

export type TaskItem = {
  title: LogContent;
  status: TaskStatus;
};

export type TasksBlock = {
  title?: LogContent;
  tasks: Array<TaskItem>;
  indent?: number;
};

export type ResultStatus = Extract<
  LogLevel,
  "success" | "warn" | "error" | "info"
>;

export type ResultBlock = {
  title: LogContent;
  status: ResultStatus;
  body?: Array<LogContent>;
  details?: Record<string, LogValue>;
  indent?: number;
};

export type GroupBlock = {
  title: LogContent;
  indent?: number;
};

export type DataBlock = {
  title?: LogContent;
  value: unknown;
  indent?: number;
};

export type TreeItem =
  | string
  | {
      name: string;
      children?: Array<TreeItem>;
    };

export type TreeBlock = {
  title?: LogContent;
  tree: Array<TreeItem>;
  indent?: number;
};

export type UrlItem =
  | string
  | {
      label?: LogContent;
      url: string;
    };

export type UrlsBlock = {
  title?: LogContent;
  urls: Array<UrlItem>;
  indent?: number;
};

export type Spinner = {
  start(): void;
  text(content: LogContent): void;
  succeed(content?: LogContent): void;
  warn(content?: LogContent): void;
  fail(content?: LogContent): void;
  stop(): void;
};

export type Progress = {
  update(current: number, content?: LogContent): void;
  succeed(content?: LogContent): void;
  fail(content?: LogContent): void;
  stop(): void;
};

export type Timer = {
  elapsed(): number;
};

export type LogLevel = "log" | "info" | "success" | "warn" | "error" | "debug";
