import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@rebolt/db": resolve(root, "packages/db/src/index.ts"),
      "@rebolt/fixtures": resolve(root, "packages/fixtures/src/index.ts"),
      "@rebolt/runtime": resolve(root, "packages/runtime/src/index.ts"),
      "@rebolt/spec": resolve(root, "packages/spec/src/index.ts")
    }
  },
  test: {
    include: ["packages/**/*.test.ts", "apps/**/*.test.ts"]
  }
});
