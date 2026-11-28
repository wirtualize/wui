import * as React from "react"
import {
  Checkbox as CheckboxPrimitive,
  RadioGroup as RadioGroupPrimitive,
  Switch as SwitchPrimitive,
  Slider as SliderPrimitive,
} from "radix-ui"
import { cn } from "../lib/cn"
import { Icon } from "../lib/icon"

export const Checkbox = React.forwardRef<
  React.ComponentRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    data-slot="checkbox"
    className={cn(
      "wui-focus peer size-4 shrink-0 rounded-[4px] border border-outline bg-surface-lowest",
      "transition-[background-color,border-color,box-shadow] duration-[var(--wui-duration-state-change)]",
      "hover:border-on-surface-variant data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary",
      "data-[state=checked]:text-on-primary data-[state=indeterminate]:text-on-primary",
      "disabled:cursor-not-allowed disabled:opacity-55",
      className,
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="grid place-items-center text-current">
      <Icon name={props.checked === "indeterminate" ? "remove" : "check"} size={14} />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = "Checkbox"

export const RadioGroup = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    data-slot="radio-group"
    className={cn("grid gap-2", className)}
    {...props}
  />
))
RadioGroup.displayName = "RadioGroup"

export const RadioGroupItem = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Item
    ref={ref}
    data-slot="radio-group-item"
    className={cn(
      "wui-focus aspect-square size-4 shrink-0 rounded-full border border-outline bg-surface-lowest",
      "transition-[background-color,border-color] duration-[var(--wui-duration-state-change)]",
      "hover:border-on-surface-variant data-[state=checked]:border-primary disabled:cursor-not-allowed disabled:opacity-55",
      className,
    )}
    {...props}
  >
    <RadioGroupPrimitive.Indicator className="grid size-full place-items-center">
      <span className="size-2 rounded-full bg-primary" />
    </RadioGroupPrimitive.Indicator>
  </RadioGroupPrimitive.Item>
))
RadioGroupItem.displayName = "RadioGroupItem"

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    data-slot="switch"
    className={cn(
      "wui-focus peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent p-0.5",
      "transition-[background-color] duration-[var(--wui-duration-state-change)]",
      "data-[state=unchecked]:bg-surface-variant data-[state=checked]:bg-primary",
      "disabled:cursor-not-allowed disabled:opacity-55",
      className,
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        "pointer-events-none block size-4 rounded-full bg-surface-lowest shadow-sm",
        "transition-transform duration-[var(--wui-duration-state-change)] ease-[var(--wui-ease-state-change)]",
        "data-[state=unchecked]:translate-x-0 data-[state=checked]:translate-x-4",
      )}
    />
  </SwitchPrimitive.Root>
))
Switch.displayName = "Switch"

export const Slider = React.forwardRef<
  React.ComponentRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    data-slot="slider"
    className={cn(
      "relative flex w-full touch-none select-none items-center data-[orientation=vertical]:h-full data-[orientation=vertical]:w-4 data-[orientation=vertical]:flex-col",
      className,
    )}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-surface-variant">
      <SliderPrimitive.Range className="absolute h-full bg-primary" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb
      aria-label={props["aria-label"]}
      aria-labelledby={props["aria-labelledby"]}
      className="wui-focus block size-4 rounded-full border-2 border-primary bg-surface-container-low shadow-sm transition-transform duration-100 hover:scale-110 focus-visible:scale-110 disabled:pointer-events-none disabled:opacity-55"
    />
  </SliderPrimitive.Root>
))
Slider.displayName = "Slider"

export interface ChoiceProps extends React.HTMLAttributes<HTMLDivElement> {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
  control?: "checkbox" | "radio" | "switch"
  value?: string
}

/** Full-row selectable control used in settings and inspectors. */
export const Choice = React.forwardRef<HTMLDivElement, ChoiceProps>(
  (
    { className, checked, onCheckedChange, label, description, disabled, control = "checkbox", value, id, ...props },
    ref,
  ) => {
    const generatedId = React.useId()
    const controlId = id ?? generatedId
    return (
      <div
        ref={ref}
        data-slot="choice"
        data-state={checked ? "checked" : "unchecked"}
        className={cn(
          "flex min-h-[var(--wui-row-h)] items-center justify-between gap-4 rounded-[var(--wui-radius-default)] px-2 py-1.5",
          "transition-colors duration-[var(--wui-duration-state-change)] hover:bg-surface-container/70",
          disabled && "opacity-55",
          className,
        )}
        {...props}
      >
        <label htmlFor={controlId} className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5">
          <span className="truncate text-body text-on-surface">{label}</span>
          {description ? (
            <span className="text-body-sm text-on-surface-variant">{description}</span>
          ) : null}
        </label>
        {control === "switch" ? (
          <Switch id={controlId} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
        ) : control === "radio" ? (
          <RadioGroupItem id={controlId} value={value ?? controlId} disabled={disabled} />
        ) : (
          <Checkbox
            id={controlId}
            checked={checked}
            onCheckedChange={(state) => onCheckedChange?.(state === true)}
            disabled={disabled}
          />
        )}
      </div>
    )
  },
)
Choice.displayName = "Choice"
