#!/usr/bin/env node
/**
 * GitHub Pages static fallback: serve the SPA shell for direct navigation to
 * documentation routes. Also verifies that the build contains the assets that
 * the Pages workflow expects.
 */
import { access, copyFile, mkdir, readFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const dist = resolve(root, "apps/docs/dist")

await access(resolve(dist, "index.html"))
await copyFile(resolve(dist, "index.html"), resolve(dist, "404.html"))

// GitHub Pages has no SPA rewrite. Emit a shell index.html for every public
// route so direct navigation returns 200 with the correct base path, then the
// client router resolves the page.
const nav = await readFile(resolve(root, "apps/docs/src/lib/nav.ts"), "utf8")
const catalog = await Promise.all(
  ["controls", "overlays", "application", "desktop"].map((name) =>
    readFile(resolve(root, `apps/docs/src/lib/catalog/${name}.tsx`), "utf8"),
  ),
)
const staticRoutes = [...nav.matchAll(/href: "(\/docs[^"]*)"/g)].map((match) => match[1])
const componentSlugs = catalog.flatMap((source) =>
  [...source.matchAll(/slug: "([a-z0-9-]+)"/g)].map((match) => match[1]),
)
const routes = new Set([
  "docs",
  "docs/components",
  "playground",
  ...staticRoutes.map((route) => route.replace(/^\//, "")),
  ...componentSlugs.map((slug) => `docs/components/${slug}`),
])
for (const route of routes) {
  const directory = resolve(dist, route)
  await mkdir(directory, { recursive: true })
  await copyFile(resolve(dist, "index.html"), resolve(directory, "index.html"))
}
console.log(`Wrote ${routes.size} static route shells for direct navigation.`)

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

// Report the generated shell count for CI logs.
const routeCount = (await readFile(resolve(dist, "sitemap.xml"), "utf8").catch(() => "")).length > 0
if (!routeCount) console.warn("warning: sitemap.xml missing from docs build")
