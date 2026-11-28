import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../lib/cn"
import { Icon, type IconName } from "../lib/icon"

export const buttonVariants = cva(
  [
    "wui-focus inline-flex select-none items-center justify-center gap-2 whitespace-nowrap",
    "font-medium text-label transition-[background-color,color,border-color,box-shadow,transform]",
    "duration-[var(--wui-duration-state-change)] ease-[var(--wui-ease-state-change)]",
    "disabled:pointer-events-none disabled:opacity-55 aria-disabled:pointer-events-none aria-disabled:opacity-55",
    "active:scale-[0.985] [&_svg]:pointer-events-none",
  ],
  {
    variants: {
      variant: {
        default:
          "rounded-[var(--wui-radius-default)] bg-primary text-on-primary shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset] hover:bg-primary/90",
        secondary:
          "rounded-[var(--wui-radius-default)] bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80",
        outline:
          "rounded-[var(--wui-radius-default)] border border-outline bg-surface-container-low text-on-surface hover:bg-surface-container",
        ghost:
          "rounded-[var(--wui-radius-default)] text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
        subtle:
          "rounded-[var(--wui-radius-default)] bg-surface-container text-on-surface hover:bg-surface-container-high",
        destructive:
          "rounded-[var(--wui-radius-default)] bg-error text-on-error hover:bg-error/90",
        "destructive-ghost":
          "rounded-[var(--wui-radius-default)] text-error hover:bg-error-container/40",
        link: "rounded-sm text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-7 min-h-7 px-2.5 text-[12px]",
        default: "h-[var(--wui-control-h)] px-3.5",
        lg: "h-11 px-5 text-[14px]",
        icon: "size-[var(--wui-control-h)] p-0",
        "icon-sm": "size-7 p-0",
        "icon-lg": "size-11 p-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  icon?: IconName
  iconRight?: IconName
  loading?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, icon, iconRight, loading, children, ...props },
    ref,
  ) => {
    if (asChild) {
      return (
        <Slot.Root
          ref={ref}
          data-slot="button"
          className={cn(buttonVariants({ variant, size }), className)}
          {...props}
        >
          {children}
        </Slot.Root>
      )
    }
    return (
      <button
        ref={ref}
        data-slot="button"
        data-loading={loading ? "true" : undefined}
        aria-busy={loading || undefined}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {loading ? (
          <span
            aria-hidden
            className="size-4 animate-[wui-spin_0.8s_linear_infinite] rounded-full border-2 border-current border-r-transparent"
          />
        ) : icon ? (
          <Icon name={icon} size={16} />
        ) : null}
        {children}
        {iconRight ? <Icon name={iconRight} size={16} /> : null}
      </button>
    )
  },
)
Button.displayName = "Button"

export interface IconButtonProps extends Omit<ButtonProps, "children" | "icon"> {
  icon: IconName
  label: string
  filled?: boolean
  tooltip?: boolean
}

/** Square icon-only control with a required accessible label. */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, label, filled, className, variant = "ghost", size = "icon", title, ...props }, ref) => (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      aria-label={label}
      title={title ?? label}
      className={className}
      {...props}
    >
      <Icon name={icon} size={size === "icon-sm" ? 16 : 20} filled={filled} />
    </Button>
  ),
)
IconButton.displayName = "IconButton"

export const ButtonGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="group"
      data-slot="button-group"
      className={cn(
        "inline-flex items-center [&>*]:rounded-none [&>*:first-child]:rounded-l-[var(--wui-radius-default)] [&>*:last-child]:rounded-r-[var(--wui-radius-default)] [&>*+*]:-ml-px",
        className,
      )}
      {...props}
    />
  ),
)
ButtonGroup.displayName = "ButtonGroup"
