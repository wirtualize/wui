import * as React from "react"
import { Toast as ToastPrimitive } from "radix-ui"
import { cn } from "../lib/cn"
import { Icon, type IconName } from "../lib/icon"

export type ToastTone = "default" | "success" | "warning" | "error"

export interface ToastItem {
  id: string
  title: string
  description?: string
  tone?: ToastTone
  icon?: IconName
  action?: { label: string; onClick: () => void }
  duration?: number
}

interface ToastContextValue {
  toast: (item: Omit<ToastItem, "id">) => string
  dismiss: (id: string) => void
  toasts: ToastItem[]
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

export const useToast = (): ToastContextValue => {
  const context = React.useContext(ToastContext)
  if (!context) throw new Error("useToast must be used inside <ToastProvider>")
  return context
}

let toastCounter = 0

const toneConfig: Record<ToastTone, { icon: IconName; className: string }> = {
  default: { icon: "info", className: "text-tertiary" },
  success: { icon: "check_circle", className: "text-success" },
  warning: { icon: "warning", className: "text-warning" },
  error: { icon: "error", className: "text-error" },
}

export interface ToastProviderProps {
  children: React.ReactNode
  /** Maximum simultaneously visible toasts. */
  limit?: number
}

/**
 * Scoped toast surface. Multiple providers (e.g. one per desktop instance) are
 * supported; toasts never leak into a global singleton.
 */
export function ToastProvider({ children, limit = 4 }: ToastProviderProps) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([])

  const dismiss = React.useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = React.useCallback(
    (item: Omit<ToastItem, "id">) => {
      toastCounter += 1
      const id = `toast-${toastCounter}`
      setToasts((current) => [...current, { ...item, id }].slice(-limit))
      return id
    },
    [limit],
  )

  const value = React.useMemo(() => ({ toast, dismiss, toasts }), [toast, dismiss, toasts])

  return (
    <ToastContext.Provider value={value}>
      <ToastPrimitive.Provider swipeDirection="right" duration={5000}>
        {children}
        <ToastPrimitive.Viewport className="pointer-events-none fixed bottom-4 right-4 z-[80] flex max-h-screen w-auto flex-col gap-2 outline-none">
          {toasts.map((item) => {
            const tone = toneConfig[item.tone ?? "default"]
            return (
              <ToastPrimitive.Root
                key={item.id}
                open
                duration={item.duration}
                onOpenChange={(open) => {
                  if (!open) dismiss(item.id)
                }}
                className={cn(
                  "wui-glass pointer-events-auto relative flex w-[min(380px,90vw)] items-start gap-3 rounded-[var(--wui-radius-lg)] p-3.5 pr-9 text-on-surface",
                  "data-[state=open]:animate-[wui-surface-in_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)]",
                  "data-[state=closed]:animate-[wui-surface-out_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]",
                  "data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=end]:animate-[wui-surface-out_120ms_ease]",
                )}
              >
                <Icon
                  name={item.icon ?? tone.icon}
                  size={20}
                  className={cn("mt-0.5", tone.className)}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <ToastPrimitive.Title className="text-title font-medium text-on-surface">
                    {item.title}
                  </ToastPrimitive.Title>
                  {item.description ? (
                    <ToastPrimitive.Description className="text-body text-on-surface-variant">
                      {item.description}
                    </ToastPrimitive.Description>
                  ) : null}
                  {item.action ? (
                    <ToastPrimitive.Action asChild altText={item.action.label}>
                      <button
                        type="button"
                        onClick={item.action.onClick}
                        className="wui-focus mt-1 self-start rounded-sm text-label font-medium text-primary underline-offset-4 hover:underline"
                      >
                        {item.action.label}
                      </button>
                    </ToastPrimitive.Action>
                  ) : null}
                </div>
                <ToastPrimitive.Close
                  aria-label="Dismiss notification"
                  className="wui-focus absolute right-2 top-2 grid size-6 place-items-center rounded-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                >
                  <Icon name="close" size={14} />
                </ToastPrimitive.Close>
              </ToastPrimitive.Root>
            )
          })}
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  )
}
