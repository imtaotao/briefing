import { now } from "aidly";

export function createTimer() {
  const start = now();
  return {
    elapsed: () => now() - start,
  };
}
