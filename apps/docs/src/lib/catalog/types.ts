import type { ComponentType } from "react"
import type { PropDefinition } from "../../components/page"

export type ComponentStatus = "stable" | "experimental" | "planned"

export type ComponentCategory =
  | "Controls"
  | "Selection"
  | "Feedback"
  | "Overlays"
  | "Navigation"
  | "Layout"
  | "Application"
  | "Data"
  | "Desktop"

export interface ComponentExample {
  title: string
  description?: string
  code: string
  Demo: ComponentType
}

export interface KeyboardBinding {
  keys: string
  action: string
}

export interface ComponentDoc {
  slug: string
  title: string
  description: string
  category: ComponentCategory
  status: ComponentStatus
  /** Component names exported from @wirtualize/wui. */
  exports: string[]
  importFrom?: "@wirtualize/wui" | "@wirtualize/wui-desktop" | "@wirtualize/wui-core"
  examples: ComponentExample[]
  props: PropDefinition[]
  accessibility: string[]
  keyboard?: KeyboardBinding[]
  theming?: string[]
  limitations?: string[]
  related?: string[]
}

export const doc = (entry: ComponentDoc): ComponentDoc => entry
