import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const root = fileURLToPath(new URL(".", import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      "@wirtualize/wui-core": `${root}packages/core/src/index.ts`,
      "@wirtualize/wui": `${root}packages/ui/src/index.ts`,
      "@wirtualize/wui-desktop": `${root}packages/desktop/src/index.ts`,
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    css: false,
    include: ["packages/**/*.test.{ts,tsx}", "apps/**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**", "**/dist/**", "**/e2e/**"],
    restoreMocks: true,
  },
})
