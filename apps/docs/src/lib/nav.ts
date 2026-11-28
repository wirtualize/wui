export interface NavLink {
  title: string
  href: string
  description?: string
}

export interface NavGroup {
  title: string
  items: NavLink[]
}

export const guideGroups: NavGroup[] = [
  {
    title: "Start",
    items: [
      { title: "Introduction", href: "/docs", description: "What WUI is and what it is not" },
      { title: "Installation", href: "/docs/installation", description: "Packages, registry and requirements" },
      { title: "Quick start", href: "/docs/quick-start", description: "Build your first window" },
      { title: "Design philosophy", href: "/docs/design-philosophy", description: "The four influences behind WUI" },
      { title: "Architecture", href: "/docs/architecture", description: "Core, components and desktop layers" },
    ],
  },
  {
    title: "Foundations",
    items: [
      { title: "Design tokens", href: "/docs/tokens", description: "DTCG source and generated variables" },
      { title: "Colors", href: "/docs/colors", description: "Semantic roles and contrast" },
      { title: "Typography", href: "/docs/typography", description: "Red Hat Text, Geist and tabular numbers" },
      { title: "Iconography", href: "/docs/iconography", description: "Material Symbols and the Lucide adapter" },
      { title: "Density", href: "/docs/density", description: "Compact, Comfortable and Touch" },
      { title: "Visual effects", href: "/docs/effects", description: "Rich, Balanced and Performance" },
      { title: "Motion", href: "/docs/motion", description: "Interruptible, frame-accurate transitions" },
      { title: "Accessibility", href: "/docs/accessibility", description: "Contrast, focus and input modalities" },
      { title: "Keyboard shortcuts", href: "/docs/keyboard", description: "Browser-aware defaults and remapping" },
    ],
  },
  {
    title: "Desktop",
    items: [
      { title: "Desktop primitives", href: "/docs/desktop", description: "The optional windowed layer" },
      { title: "Window management", href: "/docs/window-management", description: "State, focus, snapping and tiling" },
      { title: "Workspaces", href: "/docs/workspaces", description: "Isolated window sets and restoration" },
      { title: "Application layouts", href: "/docs/application-layouts", description: "Container-first desktop layouts" },
    ],
  },
  {
    title: "Customize",
    items: [
      { title: "Theming", href: "/docs/theming", description: "Scoped themes and brand overrides" },
      { title: "Advanced customization", href: "/docs/customization", description: "Tokens, effects and compositions" },
      { title: "Registry", href: "/docs/registry", description: "Install individual components" },
    ],
  },
  {
    title: "Resources",
    items: [
      { title: "Examples", href: "/docs/examples", description: "Patterns and full compositions" },
      { title: "Contributing", href: "/docs/contributing", description: "Workflow and quality gates" },
      { title: "Changelog", href: "/docs/changelog", description: "Release history" },
    ],
  },
]

export const flatGuideLinks = guideGroups.flatMap((group) => group.items)
