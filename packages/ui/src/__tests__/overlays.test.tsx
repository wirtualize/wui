import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../index"

describe("Dialog", () => {
  function DialogFixture() {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button>Open preferences</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Preferences</DialogTitle>
          <DialogDescription>Manage workspace preferences.</DialogDescription>
          <Button>Apply</Button>
        </DialogContent>
      </Dialog>
    )
  }

  it("opens from its trigger with an accessible name and description", async () => {
    const user = userEvent.setup()
    render(<DialogFixture />)

    await user.click(screen.getByRole("button", { name: "Open preferences" }))

    const dialog = await screen.findByRole("dialog")
    expect(dialog).toHaveAccessibleName("Preferences")
    expect(dialog).toHaveAccessibleDescription("Manage workspace preferences.")
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
  })

  it("closes with Escape", async () => {
    const user = userEvent.setup()
    render(<DialogFixture />)
    await user.click(screen.getByRole("button", { name: "Open preferences" }))
    await screen.findByRole("dialog")

    await user.keyboard("{Escape}")

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("closes from the explicit close button", async () => {
    const user = userEvent.setup()
    render(<DialogFixture />)
    await user.click(screen.getByRole("button", { name: "Open preferences" }))
    await screen.findByRole("dialog")

    await user.click(screen.getByRole("button", { name: "Close dialog" }))

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })
})

describe("AlertDialog", () => {
  function AlertFixture({ onAction }: { onAction: () => void }) {
    return (
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive">Delete workspace</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete workspace?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onAction}>Delete</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    )
  }

  it("cancels without invoking the destructive action", async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    render(<AlertFixture onAction={onAction} />)

    await user.click(screen.getByRole("button", { name: "Delete workspace" }))
    const dialog = await screen.findByRole("alertdialog")
    expect(dialog).toHaveAccessibleName("Delete workspace?")

    await user.click(screen.getByRole("button", { name: "Cancel" }))
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument())
    expect(onAction).not.toHaveBeenCalled()
  })

  it("runs the action and closes", async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    render(<AlertFixture onAction={onAction} />)

    await user.click(screen.getByRole("button", { name: "Delete workspace" }))
    await screen.findByRole("alertdialog")
    await user.click(screen.getByRole("button", { name: "Delete" }))

    expect(onAction).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument())
  })
})

describe("Popover", () => {
  it("opens on trigger and closes with Escape", async () => {
    const user = userEvent.setup()
    render(
      <Popover>
        <PopoverTrigger asChild>
          <Button>Filter results</Button>
        </PopoverTrigger>
        <PopoverContent>Filter options</PopoverContent>
      </Popover>,
    )

    expect(screen.queryByText("Filter options")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Filter results" }))
    expect(await screen.findByText("Filter options")).toBeInTheDocument()

    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByText("Filter options")).not.toBeInTheDocument())
  })
})

describe("Tooltip", () => {
  function TooltipFixture() {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button>Settings</Button>
          </TooltipTrigger>
          <TooltipContent>Open the settings panel</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  it("shows accessible content when the trigger is focused", async () => {
    const user = userEvent.setup()
    render(<TooltipFixture />)

    await user.tab()
    expect(screen.getByRole("button", { name: "Settings" })).toHaveFocus()

    const tooltip = await screen.findByRole("tooltip")
    expect(tooltip).toHaveTextContent("Open the settings panel")
  })

  it("shows accessible content on hover", async () => {
    const user = userEvent.setup()
    render(<TooltipFixture />)

    await user.hover(screen.getByRole("button", { name: "Settings" }))
    const tooltip = await screen.findByRole("tooltip")
    expect(tooltip).toHaveTextContent("Open the settings panel")
  })
})
