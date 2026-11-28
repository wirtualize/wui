export { CodeBlock } from "./code-block"
import * as React from "react"
import { Badge, cn, Icon, type IconName } from "@wirtualize/wui"

export interface PageHeaderProps {
  eyebrow?: string
  title: string
  description?: React.ReactNode
  badges?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({
  eyebrow,
  title,
  description,
  badges,
  actions,
  className,
}: PageHeaderProps) {
  React.useEffect(() => {
    document.title = `${title} — Wirtualize WUI`
  }, [title])
  return (
    <header className={cn("flex flex-col gap-3 pb-6 pt-2", className)}>
      {eyebrow ? (
        <p className="text-label font-medium uppercase tracking-[0.12em] text-primary">{eyebrow}</p>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-display-md text-on-surface">{title}</h1>
          {badges ? <div className="flex flex-wrap items-center gap-2">{badges}</div> : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      {description ? (
        <p className="max-w-[68ch] text-body-lg text-on-surface-variant">{description}</p>
      ) : null}
    </header>
  )
}

export function SectionHeading({
  id,
  title,
  description,
  action,
}: {
  id?: string
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-end justify-between gap-3 pb-3">
      <div className="flex flex-col gap-1">
        <h2
          id={id}
          className="scroll-mt-20 text-headline-lg text-on-surface"
          style={{ scrollMarginTop: "5rem" }}
        >
          {title}
        </h2>
        {description ? <p className="text-body text-on-surface-variant">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}

const calloutTone: Record<string, { icon: IconName; className: string; label: string }> = {
  info: { icon: "info", className: "border-tertiary/30 bg-tertiary-container/10", label: "Note" },
  warning: {
    icon: "warning",
    className: "border-warning/35 bg-warning-container/25",
    label: "Caution",
  },
  success: {
    icon: "check_circle",
    className: "border-success/30 bg-success-container/20",
    label: "Good to know",
  },
  danger: { icon: "error", className: "border-error/35 bg-error-container/20", label: "Important" },
}

export function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: keyof typeof calloutTone
  title?: string
  children: React.ReactNode
}) {
  const config = calloutTone[tone] ?? calloutTone.info!
  return (
    <aside
      role="note"
      className={cn(
        "my-4 flex gap-3 rounded-[var(--wui-radius-md)] border p-3.5 text-body text-on-surface-variant",
        config.className,
      )}
    >
      <Icon name={config.icon} size={18} className="mt-0.5 shrink-0" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-label font-medium text-on-surface">{title ?? config.label}</p>
        <div className="docs-prose text-body">{children}</div>
      </div>
    </aside>
  )
}

export interface PropDefinition {
  name: string
  type: string
  default?: string
  description: string
  required?: boolean
}

export function PropTable({ props, caption }: { props: PropDefinition[]; caption?: string }) {
  return (
    <div className="overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60">
      <table className="w-full border-collapse text-left">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className="bg-surface-container/60">
          <tr className="border-b border-outline-variant/60">
            <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
              Prop
            </th>
            <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
              Type
            </th>
            <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
              Default
            </th>
            <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
              Description
            </th>
          </tr>
        </thead>
        <tbody>
          {props.map((prop) => (
            <tr key={prop.name} className="border-b border-outline-variant/30 last:border-b-0">
              <td className="whitespace-nowrap px-3 py-2 align-top">
                <code className="font-mono text-[12px] text-on-surface">{prop.name}</code>
                {prop.required ? <span className="ml-1 text-error">*</span> : null}
              </td>
              <td className="px-3 py-2 align-top">
                <code className="font-mono text-[12px] text-tertiary">{prop.type}</code>
              </td>
              <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-[12px] text-on-surface-variant">
                {prop.default ?? "—"}
              </td>
              <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">
                {prop.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function StatusBadge({ status }: { status: "stable" | "experimental" | "planned" }) {
  const config = {
    stable: { variant: "success" as const, label: "Stable" },
    experimental: { variant: "warning" as const, label: "Experimental" },
    planned: { variant: "neutral" as const, label: "Planned" },
  }[status]
  return (
    <Badge variant={config.variant} dot>
      {config.label}
    </Badge>
  )
}
