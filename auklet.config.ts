import { AukletConfig } from "auklet";

export const config: AukletConfig = {
  build: {
    target: "es2022",
    platform: "node",
    formats: ["esm", "cjs"],
  },
};
