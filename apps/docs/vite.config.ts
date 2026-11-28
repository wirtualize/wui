import { fileURLToPath, URL } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const root = fileURLToPath(new URL("../../", import.meta.url))

export default defineConfig(({ command }) => ({
  base: command === "build" ? "/wui/" : "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@wirtualize/wui-core": `${root}packages/core/src/index.ts`,
      "@wirtualize/wui": `${root}packages/ui/src/index.ts`,
      "@wirtualize/wui-desktop": `${root}packages/desktop/src/index.ts`,
    },
  },
  build: {
    target: "es2022",
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
  server: {
    port: 5173,
  },
}))
