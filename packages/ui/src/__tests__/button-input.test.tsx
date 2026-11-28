import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import { Button, IconButton, Input, SearchInput, buttonVariants } from "../index"

describe("Button", () => {
  it("renders an accessible button and forwards clicks", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save changes</Button>)

    const button = screen.getByRole("button", { name: "Save changes" })
    await user.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("maps every variant to semantic token classes", () => {
    const expectations = {
      default: "bg-primary",
      secondary: "bg-secondary-container",
      outline: "border-outline",
      ghost: "text-on-surface-variant",
      subtle: "bg-surface-container",
      destructive: "bg-error",
      "destructive-ghost": "text-error",
      link: "text-primary",
    } as const

    for (const [variant, expected] of Object.entries(expectations)) {
      expect(buttonVariants({ variant: variant as keyof typeof expectations })).toContain(expected)
    }
  })

  it("does not fire when disabled", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Unavailable
      </Button>,
    )

    const button = screen.getByRole("button", { name: "Unavailable" })
    expect(button).toBeDisabled()
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("announces a loading state with aria-busy and a spinner", () => {
    const { container } = render(<Button loading>Syncing</Button>)
    const button = screen.getByRole("button", { name: "Syncing" })

    expect(button).toHaveAttribute("aria-busy", "true")
    expect(button).toHaveAttribute("data-loading", "true")
    expect(button).toHaveTextContent("Syncing")
    expect(container.querySelector("span[aria-hidden]")).not.toBeNull()
  })

  it("supports asChild composition (known bug: Slot receives null siblings)", () => {
    render(
      <Button asChild>
        <a href="/settings">Open settings</a>
      </Button>,
    )

    const link = screen.getByRole("link", { name: "Open settings" })
    expect(link).toHaveAttribute("href", "/settings")
    expect(link).toHaveAttribute("data-slot", "button")
  })
})

describe("IconButton", () => {
  it("always exposes an accessible label and title", () => {
    render(<IconButton icon="settings" label="Open settings" />)
    const button = screen.getByRole("button", { name: "Open settings" })
    expect(button).toHaveAttribute("title", "Open settings")
  })
})

describe("Input", () => {
  it("exposes invalid state to assistive technology", () => {
    render(<Input aria-label="Email" aria-invalid />)
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toBeInvalid()
  })

  it("accepts typed text and attributes", async () => {
    const user = userEvent.setup()
    render(<Input aria-label="Name" placeholder="Your name" />)
    const input = screen.getByRole("textbox", { name: "Name" })
    await user.type(input, "Ada")
    expect(input).toHaveValue("Ada")
    expect(input).toHaveAttribute("placeholder", "Your name")
  })
})

describe("SearchInput", () => {
  function Harness({ onClear }: { onClear: () => void }) {
    const [value, setValue] = React.useState("")
    return (
      <SearchInput
        aria-label="Search files"
        placeholder="Search…"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onClear={() => {
          setValue("")
          onClear()
        }}
      />
    )
  }

  it("shows a clear button while a value is present and clears it", async () => {
    const user = userEvent.setup()
    const onClear = vi.fn()
    render(<Harness onClear={onClear} />)

    const input = screen.getByRole("searchbox", { name: "Search files" })
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull()

    await user.type(input, "report")
    expect(input).toHaveValue("report")

    await user.click(screen.getByRole("button", { name: "Clear search" }))
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(input).toHaveValue("")
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull()
  })

  it("renders a shortcut hint when there is no value", () => {
    render(<SearchInput aria-label="Search" value="" onChange={() => {}} shortcut="Ctrl K" />)
    expect(screen.getByText("Ctrl K")).toBeInTheDocument()
  })
})
