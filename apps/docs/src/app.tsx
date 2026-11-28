import * as React from "react"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import {
  Button,
  Icon,
  Skeleton,
  ToastProvider,
} from "@wirtualize/wui"
import { DocsAppearanceProvider } from "./lib/appearance"
import { MarketingLayout } from "./components/marketing-shell"
import { Home } from "./pages/home"

const lazyNamed = <T extends Record<string, React.ComponentType>>(
  loader: () => Promise<T>,
  name: keyof T,
) => React.lazy(() => loader().then((module) => ({ default: module[name] })))

const DocsLayout = React.lazy(() =>
  import("./components/docs-shell").then((module) => ({ default: module.DocsLayout })),
)

const IntroductionPage = React.lazy(() => import("./pages/docs/introduction"))
const InstallationPage = lazyNamed(() => import("./pages/docs/installation"), "InstallationPage")
const QuickStartPage = lazyNamed(() => import("./pages/docs/quick-start"), "QuickStartPage")
const DesignPhilosophyPage = lazyNamed(
  () => import("./pages/docs/design-philosophy"),
  "DesignPhilosophyPage",
)
const ArchitecturePage = lazyNamed(() => import("./pages/docs/architecture"), "ArchitecturePage")
const TokensPage = lazyNamed(() => import("./pages/docs/foundations"), "TokensPage")
const ColorsPage = lazyNamed(() => import("./pages/docs/foundations"), "ColorsPage")
const TypographyPage = lazyNamed(() => import("./pages/docs/foundations"), "TypographyPage")
const IconographyPage = lazyNamed(() => import("./pages/docs/foundations"), "IconographyPage")
const DensityPage = lazyNamed(() => import("./pages/docs/foundations"), "DensityPage")
const EffectsPage = lazyNamed(() => import("./pages/docs/foundations"), "EffectsPage")
const MotionPage = lazyNamed(() => import("./pages/docs/foundations"), "MotionPage")
const AccessibilityPage = lazyNamed(() => import("./pages/docs/foundations"), "AccessibilityPage")
const KeyboardPage = lazyNamed(() => import("./pages/docs/foundations"), "KeyboardPage")
const DesktopPrimitivesPage = lazyNamed(() => import("./pages/docs/desktop"), "DesktopPrimitivesPage")
const WindowManagementPage = lazyNamed(() => import("./pages/docs/desktop"), "WindowManagementPage")
const WorkspacesPage = lazyNamed(() => import("./pages/docs/desktop"), "WorkspacesPage")
const ApplicationLayoutsPage = lazyNamed(
  () => import("./pages/docs/desktop"),
  "ApplicationLayoutsPage",
)
const ThemingPage = lazyNamed(() => import("./pages/docs/customization"), "ThemingPage")
const CustomizationPage = lazyNamed(() => import("./pages/docs/customization"), "CustomizationPage")
const RegistryPage = lazyNamed(() => import("./pages/docs/customization"), "RegistryPage")
const ExamplesPage = lazyNamed(() => import("./pages/docs/resources"), "ExamplesPage")
const ContributingPage = lazyNamed(() => import("./pages/docs/resources"), "ContributingPage")
const ChangelogPage = lazyNamed(() => import("./pages/docs/resources"), "ChangelogPage")
const ComponentsIndexPage = lazyNamed(() => import("./pages/components"), "ComponentsIndexPage")
const ComponentDetailPage = lazyNamed(() => import("./pages/components"), "ComponentDetailPage")
const NotFoundPage = React.lazy(() => import("./pages/docs/not-found"))

const Playground = React.lazy(() => import("./pages/playground"))

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-background p-6 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-error-container/30 text-error">
            <Icon name="error" size={24} />
          </span>
          <h1 className="text-headline-lg text-on-surface">Something went wrong</h1>
          <p className="max-w-md text-body text-on-surface-variant">
            The documentation surface failed to render. This is a bug in the preview, not in your
            application.
          </p>
          <pre className="max-w-lg overflow-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container p-3 text-left font-mono text-[11px] text-on-surface-variant">
            {this.state.error.message}
          </pre>
          <Button onClick={() => window.location.reload()} icon="refresh">Reload</Button>
        </div>
      )
    }
    return this.props.children
  }
}

function PlaygroundFallback() {
  return (
    <div className="flex h-dvh flex-col gap-3 bg-background p-4">
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-full w-full" />
    </div>
  )
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<MarketingLayout />}>
          <Route index element={<Home />} />
        </Route>
        <Route
          path="docs"
          element={
            <React.Suspense fallback={<PlaygroundFallback />}>
              <DocsLayout />
            </React.Suspense>
          }
        >
          <Route index element={<IntroductionPage />} />
          <Route path="installation" element={<InstallationPage />} />
          <Route path="quick-start" element={<QuickStartPage />} />
          <Route path="design-philosophy" element={<DesignPhilosophyPage />} />
          <Route path="architecture" element={<ArchitecturePage />} />
          <Route path="tokens" element={<TokensPage />} />
          <Route path="colors" element={<ColorsPage />} />
          <Route path="typography" element={<TypographyPage />} />
          <Route path="iconography" element={<IconographyPage />} />
          <Route path="density" element={<DensityPage />} />
          <Route path="effects" element={<EffectsPage />} />
          <Route path="motion" element={<MotionPage />} />
          <Route path="accessibility" element={<AccessibilityPage />} />
          <Route path="keyboard" element={<KeyboardPage />} />
          <Route path="desktop" element={<DesktopPrimitivesPage />} />
          <Route path="window-management" element={<WindowManagementPage />} />
          <Route path="workspaces" element={<WorkspacesPage />} />
          <Route path="application-layouts" element={<ApplicationLayoutsPage />} />
          <Route path="theming" element={<ThemingPage />} />
          <Route path="customization" element={<CustomizationPage />} />
          <Route path="registry" element={<RegistryPage />} />
          <Route path="examples" element={<ExamplesPage />} />
          <Route path="contributing" element={<ContributingPage />} />
          <Route path="changelog" element={<ChangelogPage />} />
          <Route path="components" element={<ComponentsIndexPage />} />
          <Route path="components/:slug" element={<ComponentDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route
          path="playground"
          element={
            <React.Suspense fallback={<PlaygroundFallback />}>
              <Playground />
            </React.Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export function Root() {
  return (
    <ErrorBoundary>
      <DocsAppearanceProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </DocsAppearanceProvider>
    </ErrorBoundary>
  )
}
