import * as React from "react"
import { useNavigate } from "react-router-dom"
import { CommandPalette, type CommandItem } from "@wirtualize/wui"
import { groupedComponents } from "../lib/catalog"
import { flatGuideLinks } from "../lib/nav"

export default function MarketingSearch({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const items = React.useMemo<CommandItem[]>(
    () => [
      ...flatGuideLinks.map((link) => ({
        id: link.href,
        label: link.title,
        description: link.description,
        category: "Guides",
        icon: "menu_book",
        onSelect: () => navigate(link.href),
      })),
      ...groupedComponents.flatMap((group) =>
        group.components.map((component) => ({
          id: `component-${component.slug}`,
          label: component.title,
          description: component.description,
          category: `Components · ${group.category}`,
          icon: "widgets",
          onSelect: () => navigate(`/docs/components/${component.slug}`),
        })),
      ),
    ],
    [navigate],
  )
  return <CommandPalette open={open} onOpenChange={onOpenChange} items={items} label="Search WUI" />
}
