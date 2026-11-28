import * as React from "react"
import { ThemeProvider, type ContrastMode, type ThemePreference } from "@wirtualize/wui"
import type { DensityMode, EffectsProfile } from "@wirtualize/wui-core"

export interface DocsAppearance {
  theme: ThemePreference
  density: DensityMode
  effects: EffectsProfile
  contrast: ContrastMode
}

const STORAGE_KEY = "wui-docs:appearance"

const defaultAppearance: DocsAppearance = {
  theme: "dark",
  density: "comfortable",
  effects: "rich",
  contrast: "normal",
}

interface DocsAppearanceContextValue {
  appearance: DocsAppearance
  setAppearance: (next: Partial<DocsAppearance>) => void
  toggleTheme: () => void
}

const DocsAppearanceContext = React.createContext<DocsAppearanceContextValue | null>(null)

const readStored = (): DocsAppearance => {
  if (typeof window === "undefined") return defaultAppearance
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<DocsAppearance>
    return { ...defaultAppearance, ...stored }
  } catch {
    return defaultAppearance
  }
}

export function DocsAppearanceProvider({ children }: { children: React.ReactNode }) {
  const [appearance, setAppearanceState] = React.useState<DocsAppearance>(readStored)

  const setAppearance = React.useCallback((next: Partial<DocsAppearance>) => {
    setAppearanceState((current) => ({ ...current, ...next }))
  }, [])

  React.useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appearance))
    } catch {
      /* private mode */
    }
  }, [appearance])

  const toggleTheme = React.useCallback(() => {
    setAppearanceState((current) => ({
      ...current,
      theme: current.theme === "dark" ? "light" : "dark",
    }))
  }, [])

  const value = React.useMemo(
    () => ({ appearance, setAppearance, toggleTheme }),
    [appearance, setAppearance, toggleTheme],
  )

  return (
    <DocsAppearanceContext.Provider value={value}>
      <ThemeProvider
        theme={appearance.theme}
        density={appearance.density}
        effects={appearance.effects}
        contrast={appearance.contrast}
        applyToDocument
        className="min-h-dvh"
      >
        {children}
      </ThemeProvider>
    </DocsAppearanceContext.Provider>
  )
}

export const useDocsAppearance = (): DocsAppearanceContextValue => {
  const context = React.useContext(DocsAppearanceContext)
  if (!context) throw new Error("useDocsAppearance must be used inside DocsAppearanceProvider")
  return context
}
