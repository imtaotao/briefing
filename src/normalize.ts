import { isArray, isPlainObject } from "aidly";

import { normalizeSink } from "./sink";
import type {
  DataBlock,
  GroupBlock,
  LoggerOptions,
  LogContent,
  LogValue,
  SummaryBlock,
  TaskItem,
  TasksBlock,
} from "./types";

export function normalizeOptions(options: LoggerOptions) {
  const sink = normalizeSink(options.sink);

  return {
    prefix: options.prefix ?? "",
    colors: options.colors ?? true,
    silent: options.silent ?? false,
    verbose: options.verbose ?? false,
    sink,
  };
}

export function normalizeSummaryBlock(
  valuesOrBlock: Record<string, LogValue> | SummaryBlock,
) {
  if (isSummaryBlock(valuesOrBlock)) {
    return valuesOrBlock;
  }
  return {
    values: valuesOrBlock,
  };
}

export function normalizeTasksBlock(
  tasksOrBlock: Array<TaskItem> | TasksBlock,
) {
  return isArray(tasksOrBlock)
    ? {
        tasks: tasksOrBlock,
      }
    : tasksOrBlock;
}

export function normalizeGroupBlock(titleOrBlock: LogContent | GroupBlock) {
  return isGroupBlock(titleOrBlock)
    ? titleOrBlock
    : {
        title: titleOrBlock,
      };
}

export function normalizeDataBlock(valueOrBlock: unknown | DataBlock) {
  return isDataBlock(valueOrBlock)
    ? valueOrBlock
    : {
        value: valueOrBlock,
      };
}

const isDataBlock = (value: unknown | DataBlock): value is DataBlock => {
  return isPlainObject(value) && "value" in value;
};

const isGroupBlock = (value: LogContent | GroupBlock): value is GroupBlock => {
  return isPlainObject(value) && "title" in value;
};

const isSummaryBlock = (
  value: Record<string, LogValue> | SummaryBlock,
): value is SummaryBlock => {
  return "values" in value && isPlainObject(value.values);
};
