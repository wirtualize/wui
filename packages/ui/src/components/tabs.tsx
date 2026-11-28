import * as React from "react"
import {
  Tabs as TabsPrimitive,
  Accordion as AccordionPrimitive,
  ScrollArea as ScrollAreaPrimitive,
  Collapsible as CollapsiblePrimitive,
} from "radix-ui"
import { cn } from "../lib/cn"
import { Icon } from "../lib/icon"

export const Tabs = TabsPrimitive.Root

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & { variant?: "pill" | "underline" }
>(({ className, variant = "pill", ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    data-slot="tabs-list"
    className={cn(
      "inline-flex items-center",
      variant === "pill"
        ? "h-9 gap-0.5 rounded-[var(--wui-radius-default)] bg-surface-container p-0.5"
        : "h-10 gap-4 border-b border-outline-variant/60",
      className,
    )}
    {...props}
  />
))
TabsList.displayName = "TabsList"

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> & { variant?: "pill" | "underline" }
>(({ className, variant = "pill", ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    data-slot="tabs-trigger"
    className={cn(
      "wui-focus inline-flex select-none items-center justify-center gap-2 whitespace-nowrap text-label font-medium text-on-surface-variant",
      "transition-[background-color,color,box-shadow] duration-[var(--wui-duration-state-change)]",
      "hover:text-on-surface disabled:pointer-events-none disabled:opacity-55",
      variant === "pill"
        ? "h-8 rounded-[var(--wui-radius-sm)] px-3 data-[state=active]:bg-surface-lowest data-[state=active]:text-on-surface data-[state=active]:shadow-sm"
        : "relative h-10 px-0.5 data-[state=active]:text-on-surface data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:-bottom-px data-[state=active]:after:h-0.5 data-[state=active]:after:rounded-full data-[state=active]:after:bg-primary",
      className,
    )}
    {...props}
  />
))
TabsTrigger.displayName = "TabsTrigger"

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn("mt-4 outline-none focus-visible:outline-none", className)}
    {...props}
  />
))
TabsContent.displayName = "TabsContent"

// --------------------------------------------------------------- Accordion

export const Accordion = AccordionPrimitive.Root

export const AccordionItem = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn("border-b border-outline-variant/50 last:border-b-0", className)}
    {...props}
  />
))
AccordionItem.displayName = "AccordionItem"

export const AccordionTrigger = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "wui-focus group flex min-h-10 flex-1 items-center justify-between gap-3 py-2 text-title font-medium text-on-surface",
        "transition-colors duration-100 hover:text-primary [&[data-state=open]>svg]:rotate-180",
        className,
      )}
      {...props}
    >
      {children}
      <Icon
        name="expand_more"
        size={18}
        className="text-on-surface-variant transition-transform duration-150"
      />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
))
AccordionTrigger.displayName = "AccordionTrigger"

export const AccordionContent = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className="overflow-hidden text-body text-on-surface-variant data-[state=closed]:animate-[wui-accordion-up_150ms_ease] data-[state=open]:animate-[wui-accordion-down_180ms_ease]"
    {...props}
  >
    <div className={cn("pb-3 pr-6", className)}>{children}</div>
  </AccordionPrimitive.Content>
))
AccordionContent.displayName = "AccordionContent"

// -------------------------------------------------------------- ScrollArea

export const ScrollArea = React.forwardRef<
  React.ComponentRef<typeof ScrollAreaPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root> & {
    viewportClassName?: string
    orientation?: "vertical" | "horizontal" | "both"
  }
>(({ className, children, viewportClassName, orientation = "vertical", ...props }, ref) => (
  <ScrollAreaPrimitive.Root
    ref={ref}
    data-slot="scroll-area"
    className={cn("relative overflow-hidden", className)}
    {...props}
  >
    <ScrollAreaPrimitive.Viewport
      tabIndex={0}
      className={cn("size-full rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:outline-primary", viewportClassName)}
    >
      {children}
    </ScrollAreaPrimitive.Viewport>
    {orientation !== "horizontal" ? <ScrollBar orientation="vertical" /> : null}
    {orientation !== "vertical" ? <ScrollBar orientation="horizontal" /> : null}
    <ScrollAreaPrimitive.Corner />
  </ScrollAreaPrimitive.Root>
))
ScrollArea.displayName = "ScrollArea"

export const ScrollBar = React.forwardRef<
  React.ComponentRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>
>(({ className, orientation = "vertical", ...props }, ref) => (
  <ScrollAreaPrimitive.ScrollAreaScrollbar
    ref={ref}
    orientation={orientation}
    className={cn(
      "flex touch-none select-none p-0.5 transition-colors",
      orientation === "vertical" ? "h-full w-2.5 border-l border-l-transparent" : "h-2.5 flex-col border-t border-t-transparent",
      className,
    )}
    {...props}
  >
    <ScrollAreaPrimitive.ScrollAreaThumb className="relative flex-1 rounded-full bg-outline/40" />
  </ScrollAreaPrimitive.ScrollAreaScrollbar>
))
ScrollBar.displayName = "ScrollBar"

// ------------------------------------------------------------- Collapsible

export const Collapsible = CollapsiblePrimitive.Root
export const CollapsibleTrigger = CollapsiblePrimitive.Trigger
export const CollapsibleContent = CollapsiblePrimitive.Content
