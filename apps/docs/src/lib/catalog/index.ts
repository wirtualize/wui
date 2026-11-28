import { controlDocs } from "./controls"
import { overlayDocs } from "./overlays"
import { applicationDocs } from "./application"
import { desktopDocs } from "./desktop"
import type { ComponentCategory, ComponentDoc } from "./types"

export type { ComponentDoc, ComponentExample, ComponentCategory, ComponentStatus } from "./types"

export const componentDocs: ComponentDoc[] = [
  ...controlDocs,
  ...overlayDocs,
  ...applicationDocs,
  ...desktopDocs,
]

export const componentBySlug = new Map(componentDocs.map((component) => [component.slug, component]))

export const categoryOrder: ComponentCategory[] = [
  "Controls",
  "Selection",
  "Feedback",
  "Overlays",
  "Navigation",
  "Layout",
  "Application",
  "Data",
  "Desktop",
]

export const groupedComponents = categoryOrder
  .map((category) => ({
    category,
    components: componentDocs.filter((component) => component.category === category),
  }))
  .filter((group) => group.components.length > 0)

export const findComponent = (slug: string): ComponentDoc | undefined => componentBySlug.get(slug)

import registryConfig from "../../../../../registry/registry.config.json"

const registryNames = new Set(registryConfig.items.map((item) => item.name))
const registryAliases = registryConfig.aliases as Record<string, string>

/** Maps a documentation slug to its installable registry item. */
export const registryName = (slug: string): string => {
  if (registryNames.has(slug)) return slug
  return registryAliases[slug] ?? "theme"
}

export const registryUrl = (slug: string) =>
  `https://wirtualize.github.io/wui/r/${registryName(slug)}.json`
