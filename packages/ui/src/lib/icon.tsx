import * as React from "react"
import { cn } from "./cn"

export type IconSource =
  | { type: "symbol"; name: string }
  | { type: "component"; Component: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }> }

export type IconName = string

export interface IconProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Material Symbols ligature name, e.g. "folder_open". */
  name?: IconName
  /** Optional Lucide (or other) component for the adapter path. */
  source?: IconSource
  size?: 12 | 14 | 16 | 18 | 20 | 22 | 24 | 28 | 32 | 36 | 40 | 44
  /** Material Symbols FILL axis: 1 for active dock/nav/toggle states. */
  filled?: boolean
  /** Accessible label. Without it the icon is decorative. */
  label?: string
}

/**
 * Uniform icon adapter. Material Symbols Outlined is the default per DESIGN.md;
 * Lucide or any other component set can be bound without changing markup.
 */
export const Icon = React.forwardRef<HTMLSpanElement, IconProps>(
  ({ name, source, size = 20, filled = false, label, className, style, ...props }, ref) => {
    const dimension = `${size}px`
    const shared = {
      className: cn("inline-flex shrink-0 items-center justify-center", className),
      style: { width: dimension, height: dimension, ...style },
      role: label ? "img" : undefined,
      "aria-label": label,
      "aria-hidden": label ? undefined : true,
    }

    if (source?.type === "component") {
      const Component = source.Component
      return (
        <span ref={ref} {...shared} {...props}>
          <Component className="h-full w-full" aria-hidden />
        </span>
      )
    }

    const symbol = source?.type === "symbol" ? source.name : name
    if (!symbol) return null
    return (
      <span
        ref={ref}
        {...shared}
        {...props}
        className={cn(shared.className, "wui-icon")}
        data-filled={filled ? "true" : "false"}
        style={{ ...shared.style, fontSize: dimension }}
      >
        {symbol}
      </span>
    )
  },
)
Icon.displayName = "Icon"
