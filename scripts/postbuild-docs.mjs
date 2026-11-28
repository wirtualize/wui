#!/usr/bin/env node
/**
 * GitHub Pages static fallback: serve the SPA shell for direct navigation to
 * documentation routes. Also verifies that the build contains the assets that
 * the Pages workflow expects.
 */
import { access, copyFile, readFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const dist = resolve(root, "apps/docs/dist")

await access(resolve(dist, "index.html"))
await copyFile(resolve(dist, "index.html"), resolve(dist, "404.html"))

const html = await readFile(resolve(dist, "index.html"), "utf8")
if (!html.includes("/wui/assets/")) {
  console.warn("warning: production HTML does not appear to use the /wui/ base path")
}
for (const asset of ["r/registry.json", "r/button.json", ".nojekyll"]) {
  try {
    await access(resolve(dist, asset))
  } catch {
    console.warn(`warning: expected Pages asset is missing: ${asset}`)
  }
}
console.log("Docs build finalized: 404.html fallback written.")
