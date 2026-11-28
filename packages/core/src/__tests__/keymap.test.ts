import { describe, expect, it } from "vitest"
import {
  DEFAULT_KEYMAP,
  type KeyBinding,
  type KeyboardEventLike,
  detectPlatform,
  dispatchKeyEvent,
  formatBinding,
  isEditableTarget,
  matchesBinding,
  parseBinding,
} from "../index"

const event = (
  key: string,
  modifiers: Partial<Pick<KeyboardEventLike, "ctrlKey" | "altKey" | "shiftKey" | "metaKey">> = {},
  target?: unknown,
): KeyboardEventLike => ({
  key,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false,
  target,
  ...modifiers,
})

describe("parseBinding", () => {
  it("parses keys and every modifier alias", () => {
    const parsed = parseBinding("Mod+Ctrl+Alt+Option+Shift+Meta+Command+Super+K")
    expect(parsed.key).toBe("K")
    expect(parsed.mod).toBe(true)
    expect(parsed.ctrl).toBe(true)
    expect(parsed.alt).toBe(true)
    expect(parsed.shift).toBe(true)
    expect(parsed.meta).toBe(true)
  })

  it("supports single character and symbol keys", () => {
    expect(parseBinding("Alt+[")).toMatchObject({ key: "[", alt: true })
    expect(parseBinding("Mod++")).toMatchObject({ key: "+", mod: true })
    expect(parseBinding("Ctrl+Space")).toMatchObject({ key: "Space", ctrl: true })
    expect(parseBinding("Shift+ArrowLeft")).toMatchObject({ key: "ArrowLeft", shift: true })
  })

  it("ignores unknown modifier names", () => {
    expect(parseBinding("Hyper+K")).toEqual({ key: "K" })
  })
})

describe("matchesBinding", () => {
  it("maps Mod to Meta on macOS and Ctrl elsewhere", () => {
    const binding = parseBinding("Mod+K")
    expect(matchesBinding(event("k", { metaKey: true }), binding, "mac")).toBe(true)
    expect(matchesBinding(event("k", { ctrlKey: true }), binding, "mac")).toBe(false)
    expect(matchesBinding(event("k", { ctrlKey: true }), binding, "windows")).toBe(true)
    expect(matchesBinding(event("k", { metaKey: true }), binding, "windows")).toBe(false)
    expect(matchesBinding(event("k", { ctrlKey: true }), binding, "linux")).toBe(true)
    expect(matchesBinding(event("k", { ctrlKey: true }), binding, "unknown")).toBe(true)
  })

  it("matches keys case-insensitively and through aliases", () => {
    expect(matchesBinding(event("K"), parseBinding("k"))).toBe(true)
    expect(matchesBinding(event("Escape"), parseBinding("esc"))).toBe(true)
    expect(matchesBinding(event(" "), parseBinding("spacebar"))).toBe(true)
    expect(matchesBinding(event("ArrowUp"), parseBinding("up"))).toBe(true)
  })

  it("rejects extra or missing modifiers for Mod bindings", () => {
    const binding = parseBinding("Mod+K")
    expect(matchesBinding(event("k", { ctrlKey: true, shiftKey: true }), binding, "windows")).toBe(false)
    expect(matchesBinding(event("k", { ctrlKey: true, altKey: true }), binding, "windows")).toBe(false)
    expect(matchesBinding(event("k", { ctrlKey: true, metaKey: true }), binding, "windows")).toBe(false)
    expect(matchesBinding(event("k", { metaKey: true, ctrlKey: true }), binding, "mac")).toBe(false)
    expect(matchesBinding(event("k"), binding, "windows")).toBe(false)
  })

  it("rejects extra modifiers for Ctrl, Alt and Shift bindings", () => {
    expect(matchesBinding(event("k", { ctrlKey: true, shiftKey: true }), parseBinding("Ctrl+K"), "windows")).toBe(false)
    expect(matchesBinding(event("k", { altKey: true, ctrlKey: true }), parseBinding("Alt+K"), "windows")).toBe(false)
    expect(matchesBinding(event("k", { shiftKey: true, ctrlKey: true }), parseBinding("Shift+K"), "windows")).toBe(false)
    expect(matchesBinding(event("k", { altKey: true, ctrlKey: true }), parseBinding("Ctrl+K"), "windows")).toBe(false)
  })

  it("matches explicit Meta bindings on every platform", () => {
    expect(matchesBinding(event("k", { metaKey: true }), parseBinding("Meta+K"), "windows")).toBe(true)
    expect(matchesBinding(event("k"), parseBinding("Meta+K"), "windows")).toBe(false)
  })

  it("rejects a stray Meta modifier for an unmodified binding (known bug: Meta+K matches K)", () => {
    expect(matchesBinding(event("k", { metaKey: true }), parseBinding("K"), "windows")).toBe(false)
  })
})

describe("formatBinding", () => {
  it("formats modifiers with platform-specific glyphs", () => {
    expect(formatBinding("Mod+Shift+K", "mac")).toBe("⌘⇧K")
    expect(formatBinding("Mod+Shift+K", "windows")).toBe("Ctrl+Shift+K")
    expect(formatBinding("Mod+Shift+K", "linux")).toBe("Ctrl+Shift+K")
    expect(formatBinding("Alt+[", "mac")).toBe("⌥[")
    expect(formatBinding("Alt+[", "windows")).toBe("Alt+[")
  })

  it("distinguishes explicit Ctrl and Meta from Mod", () => {
    expect(formatBinding("Ctrl+K", "mac")).toBe("⌃K")
    expect(formatBinding("Ctrl+K", "windows")).toBe("Ctrl+K")
    expect(formatBinding("Meta+K", "mac")).toBe("⌘K")
    expect(formatBinding("Meta+K", "windows")).toBe("Meta+K")
  })

  it("formats named and single-character keys", () => {
    expect(formatBinding("Escape", "windows")).toBe("Esc")
    expect(formatBinding("Enter", "windows")).toBe("Enter")
    expect(formatBinding("Space", "windows")).toBe("Space")
    expect(formatBinding("ArrowLeft", "windows")).toBe("←")
    expect(formatBinding("a", "windows")).toBe("A")
    expect(formatBinding("Mod++", "mac")).toBe("⌘+")
  })

  it("accepts a structured binding", () => {
    const binding: KeyBinding = { key: "k", ctrl: true, alt: true }
    expect(formatBinding(binding, "windows")).toBe("Ctrl+Alt+K")
    expect(formatBinding(binding, "mac")).toBe("⌃⌥K")
  })
})

describe("isEditableTarget", () => {
  it("detects form fields, contenteditable and textbox roles", () => {
    expect(isEditableTarget(document.createElement("input"))).toBe(true)
    expect(isEditableTarget(document.createElement("textarea"))).toBe(true)
    expect(isEditableTarget(document.createElement("select"))).toBe(true)

    const editable = document.createElement("div")
    editable.setAttribute("contenteditable", "true")
    const child = document.createElement("span")
    editable.append(child)
    expect(isEditableTarget(editable)).toBe(true)
    expect(isEditableTarget(child)).toBe(true)

    const textbox = document.createElement("div")
    textbox.setAttribute("role", "textbox")
    expect(isEditableTarget(textbox)).toBe(true)
  })

  it("returns false for ordinary and missing targets", () => {
    expect(isEditableTarget(document.createElement("div"))).toBe(false)
    expect(isEditableTarget(null)).toBe(false)
    expect(isEditableTarget(undefined)).toBe(false)
  })
})

describe("dispatchKeyEvent", () => {
  const input = document.createElement("input")

  it("allows modified bindings inside editable targets", () => {
    const result = dispatchKeyEvent(event("k", { ctrlKey: true }, input), DEFAULT_KEYMAP, {
      platform: "windows",
    })
    expect(result).toMatchObject({ action: "command-launcher", binding: "Mod+K", preventDefault: true })
  })

  it("ignores unmodified bindings inside editable targets unless allowlisted", () => {
    const keymap = { dismiss: "Escape" }
    expect(dispatchKeyEvent(event("Escape", {}, input), keymap, { platform: "windows" })).toBeNull()
    expect(
      dispatchKeyEvent(event("Escape", {}, input), keymap, {
        platform: "windows",
        allowInEditable: ["dismiss"],
      }),
    ).toMatchObject({ action: "dismiss" })
  })

  it("can force editable behavior off or on", () => {
    const keymap = { dismiss: "Escape" }
    expect(dispatchKeyEvent(event("Escape", {}, input), keymap, { editable: false })).toMatchObject({
      action: "dismiss",
    })
    expect(dispatchKeyEvent(event("Escape", {}, document.createElement("div")), keymap, { editable: true })).toBeNull()
  })

  it("dispatches unmodified bindings outside editable targets", () => {
    const keymap = { dismiss: "Escape" }
    expect(dispatchKeyEvent(event("Escape"), keymap)).toMatchObject({ action: "dismiss" })
  })

  it("only dispatches enabled actions", () => {
    const keymap = { first: "Mod+K", second: "Mod+J" }
    expect(
      dispatchKeyEvent(event("k", { ctrlKey: true }), keymap, {
        platform: "windows",
        enabledActions: ["second"],
      }),
    ).toBeNull()
    expect(
      dispatchKeyEvent(event("j", { ctrlKey: true }), keymap, {
        platform: "windows",
        enabledActions: ["second"],
      }),
    ).toMatchObject({ action: "second" })
  })

  it("supports arrays of bindings and returns the matched binding string", () => {
    const keymap = { launcher: ["Mod+K", "Alt+Space"] }
    expect(dispatchKeyEvent(event(" ", { altKey: true }), keymap, { platform: "windows" })).toMatchObject({
      action: "launcher",
      binding: "Alt+Space",
    })
  })
})

describe("detectPlatform", () => {
  it("detects common platform strings", () => {
    expect(detectPlatform({ platform: "MacIntel" })).toBe("mac")
    expect(detectPlatform({ userAgent: "Mozilla/5.0 (iPhone)" })).toBe("mac")
    expect(detectPlatform({ platform: "Win32" })).toBe("windows")
    expect(detectPlatform({ platform: "Linux x86_64" })).toBe("linux")
    expect(detectPlatform({ userAgent: "Android" })).toBe("linux")
    expect(detectPlatform({})).toBe("unknown")
  })
})

describe("DEFAULT_KEYMAP", () => {
  it("covers the documented desktop actions", () => {
    const expected = [
      "command-launcher",
      "close-window",
      "switch-window",
      "snap-left",
      "snap-right",
      "toggle-maximize",
      "toggle-fullscreen",
      "workspace-1",
      "workspace-2",
      "workspace-3",
      "workspace-4",
      "workspace-5",
      "workspace-6",
      "workspace-7",
      "workspace-8",
      "workspace-9",
      "toggle-overview",
      "dismiss",
    ]
    expect(Object.keys(DEFAULT_KEYMAP).sort()).toEqual(expected.sort())
    expect(DEFAULT_KEYMAP["command-launcher"]).toEqual(["Mod+K", "Alt+Space"])
    expect(DEFAULT_KEYMAP["dismiss"]).toEqual(["Escape"])
  })

  it("parses every configured binding to a non-empty key", () => {
    for (const configured of Object.values(DEFAULT_KEYMAP)) {
      for (const binding of Array.isArray(configured) ? configured : [configured]) {
        expect(parseBinding(binding).key.length).toBeGreaterThan(0)
      }
    }
  })

  it("dispatches representative default shortcuts", () => {
    expect(
      dispatchKeyEvent(event("k", { ctrlKey: true }), DEFAULT_KEYMAP, { platform: "windows" }),
    ).toMatchObject({ action: "command-launcher" })
    expect(
      dispatchKeyEvent(event(" ", { altKey: true }), DEFAULT_KEYMAP, { platform: "windows" }),
    ).toMatchObject({ action: "command-launcher" })
    expect(
      dispatchKeyEvent(event("3", { altKey: true }), DEFAULT_KEYMAP, { platform: "windows" }),
    ).toMatchObject({ action: "workspace-3" })
    expect(dispatchKeyEvent(event("Escape"), DEFAULT_KEYMAP)).toMatchObject({ action: "dismiss" })
  })
})
