/**
 * Declarative, browser-aware keyboard dispatch.
 *
 * Browsers can intercept chords before a page sees them. WUI therefore treats
 * every binding as a preference, never a guarantee, and always pairs shortcuts
 * with visible UI alternatives. Dispatch is scoped by the caller — WUI does not
 * install global handlers merely because the package is imported.
 */
export type Platform = "mac" | "windows" | "linux" | "unknown"

export interface KeyBinding {
  /** Logical key. Single characters are case-insensitive. */
  key: string
  /** Cmd on macOS, Ctrl elsewhere. */
  mod?: boolean
  ctrl?: boolean
  alt?: boolean
  shift?: boolean
  meta?: boolean
}

export interface KeyboardEventLike {
  key: string
  code?: string
  ctrlKey: boolean
  altKey: boolean
  shiftKey: boolean
  metaKey: boolean
  target?: unknown
}

const KEY_ALIASES: Record<string, string> = {
  " ": "space",
  spacebar: "space",
  esc: "escape",
  arrowleft: "arrowleft",
  left: "arrowleft",
  arrowright: "arrowright",
  right: "arrowright",
  arrowup: "arrowup",
  up: "arrowup",
  arrowdown: "arrowdown",
  down: "arrowdown",
  del: "delete",
  return: "enter",
  plus: "+",
}

const normalizeKey = (key: string): string => {
  const lower = key.toLowerCase()
  return KEY_ALIASES[lower] ?? lower
}

/** Parses "Mod+Shift+K", "Alt+[", "Ctrl+Space" into a structured binding. */
export const parseBinding = (binding: string): KeyBinding => {
  const parts = binding.split("+").map((part) => part.trim())
  const key = parts.pop() ?? ""
  const result: KeyBinding = { key: key === "" ? "+" : key }
  for (const part of parts) {
    switch (part.toLowerCase()) {
      case "mod":
        result.mod = true
        break
      case "ctrl":
      case "control":
        result.ctrl = true
        break
      case "alt":
      case "option":
        result.alt = true
        break
      case "shift":
        result.shift = true
        break
      case "meta":
      case "cmd":
      case "command":
      case "super":
        result.meta = true
        break
      default:
        break
    }
  }
  return result
}

export const detectPlatform = (navigatorLike?: { platform?: string; userAgent?: string }): Platform => {
  const source = `${navigatorLike?.platform ?? ""} ${navigatorLike?.userAgent ?? ""}`.toLowerCase()
  if (/mac|iphone|ipad|ipod/.test(source)) return "mac"
  if (/win/.test(source)) return "windows"
  if (/linux|x11|android/.test(source)) return "linux"
  return "unknown"
}

export const matchesBinding = (
  event: KeyboardEventLike,
  binding: KeyBinding,
  platform: Platform = "unknown",
): boolean => {
  if (normalizeKey(event.key) !== normalizeKey(binding.key)) return false
  const mod = platform === "mac" ? event.metaKey : event.ctrlKey
  if (Boolean(binding.mod) !== mod) return false
  if (binding.mod && platform === "mac" && event.ctrlKey) return false
  if (binding.mod && platform !== "mac" && event.metaKey) return false
  if (Boolean(binding.ctrl) !== event.ctrlKey && !binding.mod) return false
  if (Boolean(binding.alt) !== event.altKey) return false
  if (Boolean(binding.shift) !== event.shiftKey) return false
  if (!binding.meta && !binding.mod && event.metaKey) return false
  if (binding.mod && platform !== "mac" && event.metaKey) return false
  if (binding.meta !== undefined && Boolean(binding.meta) !== event.metaKey && !binding.mod) {
    return false
  }
  return true
}

export const formatBinding = (binding: string | KeyBinding, platform: Platform = "unknown"): string => {
  const parsed = typeof binding === "string" ? parseBinding(binding) : binding
  const mac = platform === "mac"
  const parts: string[] = []
  if (parsed.mod) parts.push(mac ? "⌘" : "Ctrl")
  if (parsed.ctrl && !parsed.mod) parts.push(mac ? "⌃" : "Ctrl")
  if (parsed.alt) parts.push(mac ? "⌥" : "Alt")
  if (parsed.shift) parts.push(mac ? "⇧" : "Shift")
  if (parsed.meta && !parsed.mod) parts.push(mac ? "⌘" : "Meta")
  const key = parsed.key.length === 1 ? parsed.key.toUpperCase() : titleCaseKey(parsed.key)
  parts.push(key)
  return mac ? parts.join("") : parts.join("+")
}

const titleCaseKey = (key: string): string => {
  const names: Record<string, string> = {
    escape: "Esc",
    enter: "Enter",
    space: "Space",
    tab: "Tab",
    arrowleft: "←",
    arrowright: "→",
    arrowup: "↑",
    arrowdown: "↓",
    backspace: "Backspace",
    delete: "Delete",
  }
  return names[key.toLowerCase()] ?? key
}

export interface KeymapDefinition {
  [action: string]: string | string[]
}

export interface DispatchOptions {
  platform?: Platform
  /** Block shortcuts while typing unless the binding uses a modifier. */
  editable?: boolean
  /** Actions that remain active inside text fields (command launcher, escape). */
  allowInEditable?: string[]
  /** Only dispatch these actions, when provided. */
  enabledActions?: string[]
}

export interface DispatchResult {
  action: string
  binding: string
  /** True when the action should prevent the browser default. */
  preventDefault: boolean
}

/** Resolves a keyboard event against a remappable action map. */
export const dispatchKeyEvent = (
  event: KeyboardEventLike,
  keymap: KeymapDefinition,
  options: DispatchOptions = {},
): DispatchResult | null => {
  const platform = options.platform ?? "unknown"
  const editable = options.editable ?? isEditableTarget(event.target)
  for (const [action, configured] of Object.entries(keymap)) {
    if (options.enabledActions && !options.enabledActions.includes(action)) continue
    const bindings = Array.isArray(configured) ? configured : [configured]
    for (const binding of bindings) {
      const parsed = parseBinding(binding)
      if (!matchesBinding(event, parsed, platform)) continue
      const hasModifier = parsed.mod || parsed.ctrl || parsed.alt || parsed.meta
      if (editable && !hasModifier && !options.allowInEditable?.includes(action)) continue
      return { action, binding, preventDefault: true }
    }
  }
  return null
}

/** True for inputs, textareas, selects, contenteditable and IME composition targets. */
export const isEditableTarget = (target: unknown): boolean => {
  if (!target || typeof target !== "object") return false
  const element = target as {
    tagName?: string
    isContentEditable?: boolean
    getAttribute?: (name: string) => string | null
    closest?: (selector: string) => unknown
  }
  if (element.isContentEditable) return true
  const tag = element.tagName?.toUpperCase()
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true
  if (element.getAttribute?.("role") === "textbox") return true
  return Boolean(element.closest?.("[contenteditable='true'], [data-wui-text-entry]"))
}

export const DEFAULT_KEYMAP: KeymapDefinition = {
  "command-launcher": ["Mod+K", "Alt+Space"],
  "close-window": ["Alt+Shift+Q"],
  "switch-window": ["Alt+/"],
  "snap-left": ["Alt+["],
  "snap-right": ["Alt+]"],
  "toggle-maximize": ["Alt+Enter"],
  "toggle-fullscreen": ["Alt+Shift+F"],
  "workspace-1": ["Alt+1"],
  "workspace-2": ["Alt+2"],
  "workspace-3": ["Alt+3"],
  "workspace-4": ["Alt+4"],
  "workspace-5": ["Alt+5"],
  "workspace-6": ["Alt+6"],
  "workspace-7": ["Alt+7"],
  "workspace-8": ["Alt+8"],
  "workspace-9": ["Alt+9"],
  "toggle-overview": ["Alt+Tab"],
  "dismiss": ["Escape"],
}
