import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it } from "vitest"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Checkbox,
  Slider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../index"

function CheckboxHarness() {
  const [checked, setChecked] = React.useState(false)
  return (
    <Checkbox
      aria-label="Accept terms"
      checked={checked}
      onCheckedChange={(value) => setChecked(value === true)}
    />
  )
}

function SwitchHarness() {
  const [checked, setChecked] = React.useState(false)
  return <Switch aria-label="Enable sync" checked={checked} onCheckedChange={setChecked} />
}

function SliderHarness() {
  const [value, setValue] = React.useState([50])
  return <Slider aria-label="Volume" value={value} onValueChange={setValue} max={100} step={1} />
}

describe("Checkbox", () => {
  it("toggles between checked and unchecked", async () => {
    const user = userEvent.setup()
    render(<CheckboxHarness />)
    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" })

    expect(checkbox).not.toBeChecked()
    await user.click(checkbox)
    expect(checkbox).toBeChecked()
    await user.click(checkbox)
    expect(checkbox).not.toBeChecked()
  })

  it("exposes an indeterminate state", () => {
    render(<Checkbox aria-label="Select all" checked="indeterminate" />)
    expect(screen.getByRole("checkbox", { name: "Select all" })).toBePartiallyChecked()
  })
})

describe("Switch", () => {
  it("toggles on click", async () => {
    const user = userEvent.setup()
    render(<SwitchHarness />)
    const control = screen.getByRole("switch", { name: "Enable sync" })

    expect(control).toHaveAttribute("aria-checked", "false")
    await user.click(control)
    expect(control).toHaveAttribute("aria-checked", "true")
    expect(control).toHaveAttribute("data-state", "checked")
  })
})

describe("Slider", () => {
  it("changes value with the keyboard", async () => {
    const user = userEvent.setup()
    render(<SliderHarness />)
    const thumb = screen.getByRole("slider")
    expect(thumb).toHaveAttribute("aria-valuenow", "50")

    await user.tab()
    expect(thumb).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(thumb).toHaveAttribute("aria-valuenow", "51")
    await user.keyboard("{ArrowLeft}{ArrowLeft}")
    expect(thumb).toHaveAttribute("aria-valuenow", "49")
  })
})

describe("Tabs", () => {
  function TabsFixture() {
    return (
      <Tabs defaultValue="account">
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
        </TabsList>
        <TabsContent value="account">Account settings</TabsContent>
        <TabsContent value="password">Password settings</TabsContent>
      </Tabs>
    )
  }

  it("switches the visible panel on click", async () => {
    const user = userEvent.setup()
    render(<TabsFixture />)

    const account = screen.getByRole("tab", { name: "Account" })
    const password = screen.getByRole("tab", { name: "Password" })
    expect(account).toHaveAttribute("aria-selected", "true")
    expect(screen.getByText("Account settings")).toBeInTheDocument()
    expect(screen.queryByText("Password settings")).not.toBeInTheDocument()

    await user.click(password)

    expect(password).toHaveAttribute("aria-selected", "true")
    expect(account).toHaveAttribute("aria-selected", "false")
    expect(screen.queryByText("Account settings")).not.toBeInTheDocument()
    expect(screen.getByText("Password settings")).toBeInTheDocument()
  })

  it("moves between tabs with the arrow keys", async () => {
    const user = userEvent.setup()
    render(<TabsFixture />)

    const account = screen.getByRole("tab", { name: "Account" })
    await user.click(account)
    await user.keyboard("{ArrowRight}")

    expect(screen.getByRole("tab", { name: "Password" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByText("Password settings")).toBeInTheDocument()
  })
})

describe("Accordion", () => {
  function AccordionFixture() {
    return (
      <Accordion type="single" collapsible>
        <AccordionItem value="advanced">
          <AccordionTrigger>Advanced</AccordionTrigger>
          <AccordionContent>Advanced content</AccordionContent>
        </AccordionItem>
      </Accordion>
    )
  }

  it("expands and collapses a section", async () => {
    const user = userEvent.setup()
    render(<AccordionFixture />)
    const trigger = screen.getByRole("button", { name: "Advanced" })

    expect(trigger).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByText("Advanced content")).not.toBeInTheDocument()

    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("Advanced content")).toBeInTheDocument()

    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByText("Advanced content")).not.toBeInTheDocument()
  })
})
