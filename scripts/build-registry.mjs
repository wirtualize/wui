#!/usr/bin/env node
/**
 * Emits a shadcn-compatible registry (index + individual items) into
 * apps/docs/public/r/ from the curated registry/registry.config.json.
 *
 * Source files are copied with imports rewritten to consumer aliases:
 *   @/components/wui/*  and  @/lib/wui/*
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const config = JSON.parse(await readFile(resolve(root, "registry/registry.config.json"), "utf8"))
const outDir = resolve(root, "apps/docs/public/r")
const registryBase = process.env.WUI_REGISTRY_BASE_URL ?? `${config.homepage}/r`
const resolveDependencies = (dependencies) =>
  dependencies.map((dependency) =>
    dependency.startsWith("http") || dependency.startsWith("@") ? dependency : `${registryBase}/${dependency}.json`,
  )

const targetFor = (source) => {
  if (source === "packages/ui/src/lib/cn.ts")
    return { path: "lib/wui/cn.ts", target: "@lib/wui/cn.ts", type: "registry:lib" }
  if (source === "packages/ui/src/lib/format.ts")
    return { path: "lib/wui/format.ts", target: "@lib/wui/format.ts", type: "registry:lib" }
  if (source === "packages/ui/src/lib/icon.tsx")
    return { path: "components/ui/icon.tsx", target: "@ui/icon.tsx", type: "registry:ui" }
  if (source === "packages/core/src/fuzzy.ts")
    return { path: "lib/wui/fuzzy.ts", target: "@lib/wui/fuzzy.ts", type: "registry:lib" }
  if (source === "packages/core/src/keymap.ts")
    return { path: "lib/wui/keymap.ts", target: "@lib/wui/keymap.ts", type: "registry:lib" }
  if (source === "packages/ui/src/styles.css")
    return { path: "styles/wui/wui.css", type: "registry:style" }
  if (source === "packages/ui/src/styles/tokens.generated.css")
    return { path: "styles/wui/tokens.generated.css", type: "registry:style" }
  const match = source.match(/packages\/ui\/src\/components\/(.+)\.tsx$/)
  if (match)
    return { path: `components/ui/${match[1]}.tsx`, target: `@ui/${match[1]}.tsx`, type: "registry:ui" }
  throw new Error(`No registry target mapping for ${source}`)
}

const rewrite = (source, text) => {
  let result = text
  result = result.replaceAll('from "../lib/cn"', 'from "@/lib/wui/cn"')
  result = result.replaceAll('from "../lib/icon"', 'from "@/components/ui/icon"')
  result = result.replaceAll('from "../lib/format"', 'from "@/lib/wui/format"')
  result = result.replace(/from "\.\/([a-z0-9-]+)"/g, 'from "@/components/ui/$1"')
  if (result.includes('from "@wirtualize/wui-core"')) {
    const coreTarget =
      /rankFuzzy|fuzzyMatch/.test(result) ? "@/lib/wui/fuzzy" : "@/lib/wui/keymap"
    result = result.replaceAll('from "@wirtualize/wui-core"', `from "${coreTarget}"`)
  }
  if (source === "packages/ui/src/styles.css") {
    result = result.replace('@import "./styles/tokens.generated.css";', '@import "./tokens.generated.css";')
  }
  return result
}

await rm(outDir, { recursive: true, force: true })
await mkdir(outDir, { recursive: true })

const indexItems = []
for (const item of config.items) {
  const files = []
  for (const source of item.files) {
    const target = targetFor(source)
    const content = rewrite(source, await readFile(resolve(root, source), "utf8"))
    files.push({ path: target.path, target: target.target, type: target.type, content })
  }
  const registryItem = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    dependencies: item.dependencies ?? [],
    registryDependencies: resolveDependencies(item.registryDependencies ?? []),
    files,
  }
  await writeFile(resolve(outDir, `${item.name}.json`), `${JSON.stringify(registryItem, null, 2)}\n`)
  indexItems.push({
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    dependencies: item.dependencies ?? [],
    registryDependencies: resolveDependencies(item.registryDependencies ?? []),
    files: files.map((file) => ({ path: file.path, target: file.target, type: file.type })),
  })
}

const index = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: config.name,
  homepage: config.homepage,
  items: indexItems,
}

await writeFile(resolve(outDir, "registry.json"), `${JSON.stringify(index, null, 2)}\n`)
await writeFile(resolve(outDir, ".nojekyll"), "")
console.log(`Generated ${config.items.length} registry items → apps/docs/public/r/`)
