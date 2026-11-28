import * as React from "react"
import { Label as LabelPrimitive } from "radix-ui"
import { cn } from "../lib/cn"
import { Icon } from "../lib/icon"
import { Kbd } from "./badge"

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      className={cn(
        "wui-focus h-[var(--wui-control-h)] w-full rounded-[var(--wui-radius-default)] border border-outline bg-surface-container-low px-3 text-body text-on-surface",
        "placeholder:text-on-surface-variant/80",
        "transition-[border-color,box-shadow,background-color] duration-[var(--wui-duration-state-change)]",
        "hover:border-on-surface-variant/70 focus-visible:border-primary",
        "disabled:cursor-not-allowed disabled:opacity-55",
        "aria-[invalid=true]:border-error aria-[invalid=true]:focus-visible:outline-error",
        "file:mr-3 file:border-0 file:bg-transparent file:text-label file:text-on-surface",
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = "Input"

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    data-slot="textarea"
    className={cn(
      "wui-focus wui-scroll min-h-20 w-full resize-y rounded-[var(--wui-radius-default)] border border-outline bg-surface-container-low px-3 py-2 text-body text-on-surface",
      "placeholder:text-on-surface-variant/80 transition-[border-color,box-shadow] duration-[var(--wui-duration-state-change)]",
      "hover:border-on-surface-variant/70 focus-visible:border-primary",
      "disabled:cursor-not-allowed disabled:opacity-55",
      "aria-[invalid=true]:border-error",
      className,
    )}
    {...props}
  />
))
Textarea.displayName = "Textarea"

export interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  shortcut?: string
  onClear?: () => void
  containerClassName?: string
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, containerClassName, shortcut, onClear, value, ...props }, ref) => (
    <div
      data-slot="search-input"
      className={cn(
        "group relative flex h-[var(--wui-control-h)] items-center rounded-[var(--wui-radius-default)] border border-outline bg-surface-container-low",
        "transition-[border-color,box-shadow] duration-[var(--wui-duration-state-change)] focus-within:border-primary",
        containerClassName,
      )}
    >
      <Icon name="search" size={16} className="ml-3 text-on-surface-variant" />
      <input
        ref={ref}
        type="search"
        value={value}
        className={cn(
          "h-full w-full bg-transparent px-2.5 text-body text-on-surface outline-none placeholder:text-on-surface-variant/80",
          "[&::-webkit-search-cancel-button]:appearance-none",
          className,
        )}
        {...props}
      />
      {value && onClear ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="wui-focus mr-1.5 grid size-7 place-items-center rounded-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
        >
          <Icon name="close" size={14} />
        </button>
      ) : shortcut ? (
        <Kbd className="mr-2">{shortcut}</Kbd>
      ) : null}
    </div>
  ),
)
SearchInput.displayName = "SearchInput"

export const Label = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    data-slot="label"
    className={cn(
      "text-label font-medium text-on-surface select-none peer-disabled:opacity-55",
      className,
    )}
    {...props}
  />
))
Label.displayName = "Label"

export interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode
  description?: React.ReactNode
  error?: React.ReactNode
  htmlFor?: string
  required?: boolean
}

export const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ className, label, description, error, htmlFor, required, children, ...props }, ref) => {
    const descriptionId = htmlFor ? `${htmlFor}-description` : undefined
    const errorId = htmlFor ? `${htmlFor}-error` : undefined
    return (
      <div ref={ref} data-slot="field" className={cn("flex flex-col gap-1.5", className)} {...props}>
        {label ? (
          <Label htmlFor={htmlFor}>
            {label}
            {required ? (
              <span className="ml-0.5 text-error" aria-hidden>
                *
              </span>
            ) : null}
          </Label>
        ) : null}
        {children}
        {error ? (
          <p id={errorId} className="flex items-center gap-1.5 text-body-sm text-error" role="alert">
            <Icon name="error" size={14} />
            {error}
          </p>
        ) : description ? (
          <p id={descriptionId} className="text-body-sm text-on-surface-variant">
            {description}
          </p>
        ) : null}
      </div>
    )
  },
)
Field.displayName = "Field"
