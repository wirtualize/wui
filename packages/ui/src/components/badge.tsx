import * as React from "react"
import { Separator as SeparatorPrimitive, Progress as ProgressPrimitive, Avatar as AvatarPrimitive } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../lib/cn"
import { Icon, type IconName } from "../lib/icon"

export const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-sm border font-medium text-label",
  {
    variants: {
      variant: {
        neutral: "border-outline-variant bg-surface-container text-on-surface-variant",
        primary: "border-transparent bg-primary-container text-on-primary-container",
        secondary: "border-transparent bg-secondary-container text-on-secondary-container",
        tertiary: "border-transparent bg-tertiary-container/25 text-tertiary",
        success: "border-transparent bg-success-container text-on-success-container",
        warning: "border-transparent bg-warning-container text-on-warning-container",
        error: "border-transparent bg-error-container/25 text-error",
        outline: "border-outline bg-transparent text-on-surface",
      },
      size: {
        default: "h-[22px] px-2",
        sm: "h-[18px] px-1.5 text-[11px]",
      },
    },
    defaultVariants: { variant: "neutral", size: "default" },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean
  icon?: IconName
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, dot, icon, children, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="badge"
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    >
      {dot ? <span aria-hidden className="size-1.5 rounded-full bg-current" /> : null}
      {icon ? <Icon name={icon} size={12} /> : null}
      {children}
    </span>
  ),
)
Badge.displayName = "Badge"

export const Kbd = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, children, ...props }, ref) => (
    <kbd
      ref={ref}
      data-slot="kbd"
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-outline-variant bg-surface-container px-1",
        "font-mono text-[11px] font-medium text-on-surface-variant tabular",
        className,
      )}
      {...props}
    >
      {children}
    </kbd>
  ),
)
Kbd.displayName = "Kbd"

export const Separator = React.forwardRef<
  React.ComponentRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(({ className, orientation = "horizontal", decorative = true, ...props }, ref) => (
  <SeparatorPrimitive.Root
    ref={ref}
    decorative={decorative}
    orientation={orientation}
    data-slot="separator"
    className={cn(
      "shrink-0 bg-outline-variant/60",
      orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
      className,
    )}
    {...props}
  />
))
Separator.displayName = "Separator"

export const Progress = React.forwardRef<
  React.ComponentRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> & { tone?: "primary" | "success" | "warning" | "error" }
>(({ className, value, tone = "primary", ...props }, ref) => {
  const toneClass = {
    primary: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    error: "bg-error",
  }[tone]
  return (
    <ProgressPrimitive.Root
      ref={ref}
      data-slot="progress"
      value={value}
      className={cn("relative h-1.5 w-full overflow-hidden rounded-full bg-surface-variant", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn("h-full rounded-full transition-transform duration-200", toneClass)}
        style={{ transform: `translateX(-${100 - (value ?? 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  )
})
Progress.displayName = "Progress"

export const Skeleton = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="skeleton"
      aria-hidden
      className={cn(
        "rounded-[var(--wui-radius-sm)] bg-[linear-gradient(90deg,var(--wui-surface-container-high)_25%,var(--wui-surface-container-highest)_50%,var(--wui-surface-container-high)_75%)] bg-[length:200%_100%]",
        "animate-[wui-shimmer_1.6s_ease-in-out_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  ),
)
Skeleton.displayName = "Skeleton"

export const Spinner = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      role="status"
      aria-label="Loading"
      className={cn(
        "inline-block size-4 animate-[wui-spin_0.8s_linear_infinite] rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  ),
)
Spinner.displayName = "Spinner"

export interface AvatarProps
  extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>,
    VariantProps<typeof avatarVariants> {}

const avatarVariants = cva(
  "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-surface-container-high text-on-surface-variant",
  {
    variants: {
      size: {
        sm: "size-6 text-[10px]",
        default: "size-8 text-[11px]",
        lg: "size-10 text-[13px]",
        xl: "size-14 text-[15px]",
      },
    },
    defaultVariants: { size: "default" },
  },
)

export const Avatar = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Root>,
  AvatarProps
>(({ className, size, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    data-slot="avatar"
    className={cn(avatarVariants({ size }), className)}
    {...props}
  />
))
Avatar.displayName = "Avatar"

export const AvatarImage = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn("aspect-square size-full object-cover", className)}
    {...props}
  />
))
AvatarImage.displayName = "AvatarImage"

export const AvatarFallback = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn("grid size-full place-items-center font-medium", className)}
    {...props}
  />
))
AvatarFallback.displayName = "AvatarFallback"
