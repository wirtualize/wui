import * as React from "react"
import type { DensityMode, EffectsProfile, ThemeName } from "@wirtualize/wui-core"
import { cn } from "../lib/cn"

export type ThemePreference = ThemeName | "system"
export type ContrastMode = "normal" | "high"

export interface WuiTheme {
  theme: ThemePreference
  resolvedTheme: ThemeName
  density: DensityMode
  effects: EffectsProfile
  contrast: ContrastMode
}

export interface ThemeProviderProps extends React.HTMLAttributes<HTMLDivElement> {
  theme?: ThemePreference
  density?: DensityMode
  effects?: EffectsProfile
  contrast?: ContrastMode
  /** Mirror theme attributes onto <html> for portals and full-page consumers. */
  applyToDocument?: boolean
  children: React.ReactNode
}

interface ThemeContextValue extends WuiTheme {
  setTheme: (theme: ThemePreference) => void
  setDensity: (density: DensityMode) => void
  setEffects: (effects: EffectsProfile) => void
  setContrast: (contrast: ContrastMode) => void
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

const getSystemTheme = (): ThemeName => {
  if (typeof window === "undefined" || !window.matchMedia) return "light"
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

/**
 * Scoped theme surface. Sets WUI theme attributes without touching the global
 * document by default, so multiple independent desktops/themes can coexist.
 */
export function ThemeProvider({
  theme: controlledTheme,
  density: controlledDensity,
  effects: controlledEffects,
  contrast: controlledContrast,
  applyToDocument = false,
  className,
  children,
  ...props
}: ThemeProviderProps) {
  const parent = React.useContext(ThemeContext)
  const [theme, setTheme] = React.useState<ThemePreference>(
    controlledTheme ?? parent?.theme ?? "system",
  )
  const [density, setDensity] = React.useState<DensityMode>(() => {
    if (controlledDensity ?? parent?.density) return (controlledDensity ?? parent?.density) as DensityMode
    // Coarse pointers automatically engage Touch density per DESIGN.md.
    if (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches) {
      return "touch"
    }
    return "comfortable"
  })
  const [effects, setEffects] = React.useState<EffectsProfile>(
    controlledEffects ?? parent?.effects ?? "rich",
  )
  const [contrast, setContrast] = React.useState<ContrastMode>(
    controlledContrast ?? parent?.contrast ?? "normal",
  )
  const [systemTheme, setSystemTheme] = React.useState<ThemeName>(getSystemTheme)

  React.useEffect(() => {
    if (controlledTheme !== undefined) setTheme(controlledTheme)
    else if (parent) setTheme(parent.theme)
  }, [controlledTheme, parent])
  React.useEffect(() => {
    if (controlledDensity !== undefined) setDensity(controlledDensity)
    else if (parent) setDensity(parent.density)
  }, [controlledDensity, parent])
  React.useEffect(() => {
    if (controlledEffects !== undefined) setEffects(controlledEffects)
    else if (parent) setEffects(parent.effects)
  }, [controlledEffects, parent])
  React.useEffect(() => {
    if (controlledContrast !== undefined) setContrast(controlledContrast)
    else if (parent) setContrast(parent.contrast)
  }, [controlledContrast, parent])

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const query = window.matchMedia("(prefers-color-scheme: dark)")
    const listener = (event: MediaQueryListEvent) => setSystemTheme(event.matches ? "dark" : "light")
    query.addEventListener("change", listener)
    return () => query.removeEventListener("change", listener)
  }, [])

  const resolvedTheme: ThemeName =
    theme === "system" ? (parent?.resolvedTheme ?? systemTheme) : theme

  React.useEffect(() => {
    if (!applyToDocument || typeof document === "undefined") return
    const root = document.documentElement
    root.dataset.wuiTheme = resolvedTheme
    root.dataset.density = density
    root.dataset.wuiEffects = effects
    if (contrast === "high") root.dataset.contrast = "high"
    else delete root.dataset.contrast
  }, [applyToDocument, resolvedTheme, density, effects, contrast])

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      density,
      effects,
      contrast,
      setTheme,
      setDensity,
      setEffects,
      setContrast,
    }),
    [theme, resolvedTheme, density, effects, contrast],
  )

  return (
    <ThemeContext.Provider value={value}>
      <div
        data-wui-theme={resolvedTheme}
        data-density={density}
        data-wui-effects={effects}
        data-contrast={contrast === "high" ? "high" : undefined}
        className={cn("wui-root", className)}
        {...props}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  )
}

export const useWuiTheme = (): ThemeContextValue => {
  const context = React.useContext(ThemeContext)
  if (!context) throw new Error("useWuiTheme must be used inside <ThemeProvider>")
  return context
}

export interface UseControllableStateOptions<T> {
  value?: T
  defaultValue: T
  onChange?: (value: T) => void
}

export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): [T, (next: T) => void] {
  const [internal, setInternal] = React.useState(defaultValue)
  const current = value !== undefined ? value : internal
  const set = React.useCallback(
    (next: T) => {
      if (value === undefined) setInternal(next)
      onChange?.(next)
    },
    [value, onChange],
  )
  return [current, set]
}

/** Tracks the user's reduced-motion preference without forcing animation changes. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(query.matches)
    const listener = (event: MediaQueryListEvent) => setReduced(event.matches)
    query.addEventListener("change", listener)
    return () => query.removeEventListener("change", listener)
  }, [])
  return reduced
}
