import { defineConfig, mergeConfig } from "vitest/config";

import baseConfig from "./vitest.config";

// Отдельный конфиг для проверки на реальной модели: npm run eval
export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      include: ["tests/eval/**/*.eval.ts"],
      testTimeout: 90_000,
    },
  }),
);
