import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import { ToastProvider, useToast } from "../index"

function ToastControls({ onAction }: { onAction?: () => void }) {
  const { toast } = useToast()
  const [count, setCount] = React.useState(0)

  return (
    <div>
      <button
        type="button"
        onClick={() =>
          toast({
            title: "Saved",
            description: "Your changes were saved.",
            tone: "success",
          })
        }
      >
        Show toast
      </button>
      <button
        type="button"
        onClick={() =>
          toast({
            title: "File deleted",
            action: { label: "Undo", onClick: () => onAction?.() },
          })
        }
      >
        Show action toast
      </button>
      <button
        type="button"
        onClick={() => {
          const next = count + 1
          setCount(next)
          toast({ title: `Toast ${next}` })
        }}
      >
        Add counted toast
      </button>
    </div>
  )
}

describe("ToastProvider", () => {
  it("shows a toast with title and description", async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <ToastControls />
      </ToastProvider>,
    )

    await user.click(screen.getByRole("button", { name: "Show toast" }))

    expect(await screen.findByText("Saved")).toBeInTheDocument()
    expect(screen.getByText("Your changes were saved.")).toBeInTheDocument()
  })

  it("dismisses a toast from its close button", async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <ToastControls />
      </ToastProvider>,
    )

    await user.click(screen.getByRole("button", { name: "Show toast" }))
    await screen.findByText("Saved")
    await user.click(screen.getByRole("button", { name: "Dismiss notification" }))

    await waitFor(() => expect(screen.queryByText("Saved")).not.toBeInTheDocument())
  })

  it("invokes an action callback", async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    render(
      <ToastProvider>
        <ToastControls onAction={onAction} />
      </ToastProvider>,
    )

    await user.click(screen.getByRole("button", { name: "Show action toast" }))
    await screen.findByText("File deleted")
    await user.click(screen.getByRole("button", { name: "Undo" }))

    expect(onAction).toHaveBeenCalledTimes(1)
  })

  it("keeps only the newest toasts up to the limit", async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider limit={2}>
        <ToastControls />
      </ToastProvider>,
    )

    const add = screen.getByRole("button", { name: "Add counted toast" })
    await user.click(add)
    await user.click(add)
    await user.click(add)

    expect(screen.getByText("Toast 3")).toBeInTheDocument()
    expect(screen.getByText("Toast 2")).toBeInTheDocument()
    expect(screen.queryByText("Toast 1")).not.toBeInTheDocument()
    expect(screen.getAllByText(/^Toast \d$/)).toHaveLength(2)
  })

  it("throws when useToast is used outside the provider", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<ToastControls />)).toThrow("useToast must be used inside <ToastProvider>")
    consoleError.mockRestore()
  })
})
