import * as React from "react"
import {
  Dialog as DialogPrimitive,
  AlertDialog as AlertDialogPrimitive,
  Popover as PopoverPrimitive,
  Tooltip as TooltipPrimitive,
} from "radix-ui"
import { cn } from "../lib/cn"
import { Icon, type IconName } from "../lib/icon"
import { Button } from "./button"

const overlayClass =
  "fixed inset-0 z-50 bg-scrim/40 data-[state=open]:animate-[wui-surface-in_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)] data-[state=closed]:animate-[wui-surface-out_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]"

const contentClass =
  "wui-glass wui-scroll fixed left-1/2 top-1/2 z-50 grid max-h-[min(85vh,720px)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-auto rounded-[var(--wui-radius-lg)] p-5 text-on-surface data-[state=open]:animate-[wui-surface-in_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)] data-[state=closed]:animate-[wui-surface-out_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]"

// ------------------------------------------------------------------ Dialog

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close
export const DialogPortal = DialogPrimitive.Portal

export const DialogOverlay = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay ref={ref} className={cn(overlayClass, className)} {...props} />
))
DialogOverlay.displayName = "DialogOverlay"

export const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { hideClose?: boolean }
>(({ className, children, hideClose, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      data-slot="dialog-content"
      className={cn(contentClass, className)}
      {...props}
    >
      {children}
      {hideClose ? null : (
        <DialogPrimitive.Close asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close dialog"
            className="absolute right-3 top-3"
          >
            <Icon name="close" size={16} />
          </Button>
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
))
DialogContent.displayName = "DialogContent"

export const DialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-1 pr-8", className)} {...props} />
  ),
)
DialogHeader.displayName = "DialogHeader"

export const DialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  ),
)
DialogFooter.displayName = "DialogFooter"

export const DialogTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("text-headline-md text-on-surface", className)}
    {...props}
  />
))
DialogTitle.displayName = "DialogTitle"

export const DialogDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-body text-on-surface-variant", className)}
    {...props}
  />
))
DialogDescription.displayName = "DialogDescription"

// ------------------------------------------------------------- AlertDialog

export const AlertDialog = AlertDialogPrimitive.Root
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger

export const AlertDialogContent = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Portal>
    <AlertDialogPrimitive.Overlay className={overlayClass} />
    <AlertDialogPrimitive.Content
      ref={ref}
      data-slot="alert-dialog-content"
      className={cn(contentClass, "max-w-md", className)}
      {...props}
    />
  </AlertDialogPrimitive.Portal>
))
AlertDialogContent.displayName = "AlertDialogContent"

export const AlertDialogTitle = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title
    ref={ref}
    className={cn("text-headline-md text-on-surface", className)}
    {...props}
  />
))
AlertDialogTitle.displayName = "AlertDialogTitle"

export const AlertDialogDescription = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Description
    ref={ref}
    className={cn("text-body text-on-surface-variant", className)}
    {...props}
  />
))
AlertDialogDescription.displayName = "AlertDialogDescription"

export const AlertDialogAction = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Action ref={ref} asChild>
    <Button className={className} {...props} />
  </AlertDialogPrimitive.Action>
))
AlertDialogAction.displayName = "AlertDialogAction"

export const AlertDialogCancel = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Cancel>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Cancel ref={ref} asChild>
    <Button variant="outline" className={className} {...props} />
  </AlertDialogPrimitive.Cancel>
))
AlertDialogCancel.displayName = "AlertDialogCancel"

// ------------------------------------------------------------------ Sheet

export interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  side?: "right" | "left" | "bottom"
}

export const Sheet = DialogPrimitive.Root
export const SheetTrigger = DialogPrimitive.Trigger
export const SheetClose = DialogPrimitive.Close

export const SheetContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  SheetContentProps
>(({ className, children, side = "right", ...props }, ref) => {
  const sideClass =
    side === "right"
      ? "inset-y-0 right-0 h-full w-[min(380px,90vw)] border-l data-[state=open]:animate-[wui-sheet-in-right_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)] data-[state=closed]:animate-[wui-sheet-out-right_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]"
      : side === "left"
        ? "inset-y-0 left-0 h-full w-[min(380px,90vw)] border-r data-[state=open]:animate-[wui-sheet-in-left_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)] data-[state=closed]:animate-[wui-sheet-out-left_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]"
        : "inset-x-0 bottom-0 max-h-[85vh] rounded-t-[var(--wui-radius-xl)] data-[state=open]:animate-[wui-sheet-in-bottom_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)] data-[state=closed]:animate-[wui-sheet-out-bottom_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]"
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={ref}
        data-slot="sheet-content"
        className={cn(
          "wui-glass fixed z-50 flex flex-col gap-4 overflow-y-auto p-5 text-on-surface",
          side === "bottom" ? "border-t" : "",
          sideClass,
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close panel"
            className="absolute right-3 top-3"
          >
            <Icon name="close" size={16} />
          </Button>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
})
SheetContent.displayName = "SheetContent"

export const SheetHeader = DialogHeader
export const SheetTitle = DialogTitle
export const SheetDescription = DialogDescription

// ---------------------------------------------------------------- Popover

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverAnchor = PopoverPrimitive.Anchor
export const PopoverClose = PopoverPrimitive.Close

export const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = "center", sideOffset = 6, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      data-slot="popover-content"
      className={cn(
        "wui-glass z-50 w-auto min-w-52 rounded-[var(--wui-radius-lg)] p-2 text-on-surface outline-none",
        "data-[state=open]:animate-[wui-surface-in_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)]",
        "data-[state=closed]:animate-[wui-surface-out_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]",
        className,
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
))
PopoverContent.displayName = "PopoverContent"

// ---------------------------------------------------------------- Tooltip

export const TooltipProvider = TooltipPrimitive.Provider
export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger = TooltipPrimitive.Trigger

export const TooltipContent = React.forwardRef<
  React.ComponentRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      data-slot="tooltip-content"
      className={cn(
        "z-50 max-w-64 rounded-[var(--wui-radius-sm)] bg-inverse-surface px-2 py-1 text-[12px] font-medium text-inverse-on-surface shadow-md",
        "data-[state=delayed-open]:animate-[wui-surface-in_120ms_var(--wui-ease-surface-enter)]",
        className,
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
))
TooltipContent.displayName = "TooltipContent"

export interface IconTipProps {
  icon: IconName
  label: string
  side?: "top" | "bottom" | "left" | "right"
  filled?: boolean
  className?: string
}

/** Icon button with a tooltip and a mandatory accessible label. */
export function IconTip({ icon, label, side = "bottom", filled, className }: IconTipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={label} className={className}>
          <Icon name={icon} size={20} filled={filled} />
        </Button>
      </TooltipTrigger>
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  )
}
