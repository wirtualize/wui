import * as React from "react"
import { Link } from "react-router-dom"
import { Badge, Button, Icon } from "@wirtualize/wui"

export default function NotFoundPage() {
  React.useEffect(() => {
    document.title = "Page not found — Wirtualize WUI"
  }, [])
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-surface-container text-on-surface-variant">
        <Icon name="search_off" size={32} />
      </span>
      <div className="flex flex-col items-center gap-2">
        <Badge variant="outline">404</Badge>
        <h1 className="text-display-md text-on-surface">This page is not in the workspace</h1>
        <p className="max-w-md text-body-lg text-on-surface-variant">
          The link may be outdated, or the page may not exist yet. The documentation is still under
          construction, so some paths are intentionally absent.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2 pt-2">
        <Button asChild icon="home">
          <Link to="/">Back to home</Link>
        </Button>
        <Button asChild variant="outline" icon="menu_book">
          <Link to="/docs">Documentation</Link>
        </Button>
        <Button asChild variant="ghost" icon="widgets">
          <Link to="/docs/components">Components</Link>
        </Button>
      </div>
      <p className="pt-2 text-body-sm text-on-surface-variant">
        You can also open the{" "}
        <Link className="text-primary underline underline-offset-4" to="/playground">
          playground
        </Link>{" "}
        or return to the{" "}
        <Link className="text-primary underline underline-offset-4" to="/docs/quick-start">
          quick start
        </Link>
        .
      </p>
    </div>
  )
}
