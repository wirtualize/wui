import * as React from "react"
import { Link, useParams } from "react-router-dom"
import {
  Badge,
  Button,
  Icon,
  SearchInput,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@wirtualize/wui"
import { CodeBlock } from "../components/code-block"
import {
  Callout,
  PageHeader,
  PropTable,
  SectionHeading,
  StatusBadge,
} from "../components/page"
import {
  componentDocs,
  findComponent,
  groupedComponents,
  registryUrl,
  type ComponentDoc,
  type ComponentExample,
} from "../lib/catalog"

export function ComponentsIndexPage() {
  const [query, setQuery] = React.useState("")
  const filtered = query
    ? componentDocs.filter((component) =>
        `${component.title} ${component.description} ${component.category} ${component.exports.join(" ")}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
    : componentDocs

  const groups = groupedComponents
    .map((group) => ({
      ...group,
      components: group.components.filter((component) => filtered.includes(component)),
    }))
    .filter((group) => group.components.length > 0)

  return (
    <>
      <PageHeader
        eyebrow="Library"
        title="Components"
        description="Accessible, composable primitives and desktop application patterns. Every page is rendered from the real components used by the library."
        badges={
          <>
            <Badge variant="outline">{componentDocs.length} documented</Badge>
            <Badge variant="success" dot>Stable APIs</Badge>
            <Badge variant="neutral">Pre-release</Badge>
          </>
        }
        actions={
          <Button asChild variant="outline" icon="apps">
            <Link to="/playground">Open playground</Link>
          </Button>
        }
      />

      <div className="sticky top-14 z-20 -mx-4 mb-6 border-b border-outline-variant/40 bg-background/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <SearchInput
          aria-label="Filter components"
          placeholder="Filter by name, category or export…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onClear={() => setQuery("")}
          containerClassName="max-w-md"
        />
      </div>

      {groups.length === 0 ? (
        <div className="rounded-[var(--wui-radius-lg)] border border-dashed border-outline-variant/70 p-10 text-center">
          <Icon name="search_off" size={24} className="mx-auto text-on-surface-variant" />
          <p className="mt-2 text-title text-on-surface">No components match “{query}”</p>
          <p className="text-body text-on-surface-variant">Try a different name or category.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-10 pb-8">
          {groups.map((group) => (
            <section key={group.category} id={group.category.toLowerCase()} className="scroll-mt-28">
              <SectionHeading
                title={group.category}
                description={`${group.components.length} ${
                  group.components.length === 1 ? "component" : "components"
                }`}
              />
              <div className="grid gap-2 sm:grid-cols-2">
                {group.components.map((component) => (
                  <Link
                    key={component.slug}
                    to={`/docs/components/${component.slug}`}
                    className="wui-focus group flex flex-col gap-1.5 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-lowest p-3.5 transition-colors duration-100 hover:border-primary/40 hover:bg-surface-container/40"
                  >
                    <div className="flex items-center gap-2">
                      <h3 className="text-title font-medium text-on-surface">{component.title}</h3>
                      <StatusBadge status={component.status} />
                      <Icon
                        name="arrow_forward"
                        size={16}
                        className="ml-auto text-on-surface-variant transition-transform duration-100 group-hover:translate-x-0.5"
                      />
                    </div>
                    <p className="line-clamp-2 text-body-sm text-on-surface-variant">{component.description}</p>
                    <p className="mt-auto pt-1 font-mono text-[11px] text-on-surface-variant/70">
                      {component.exports.slice(0, 3).join(" · ")}
                      {component.exports.length > 3 ? ` +${component.exports.length - 3}` : ""}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  )
}

function ExamplePreview({ example }: { example: ComponentExample }) {
  const [tab, setTab] = React.useState("preview")
  const Demo = example.Demo
  return (
    <div className="overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-lowest">
      <Tabs value={tab} onValueChange={setTab}>
        <div className="flex items-center justify-between gap-2 border-b border-outline-variant/50 px-3 py-1.5">
          <p className="text-label font-medium text-on-surface">{example.title}</p>
          <TabsList variant="pill" className="h-7">
            <TabsTrigger value="preview" className="h-6 px-2 text-[11px]">Preview</TabsTrigger>
            <TabsTrigger value="code" className="h-6 px-2 text-[11px]">Code</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="preview" className="m-0">
          <div className="docs-grid-backdrop flex min-h-52 flex-wrap items-center justify-center gap-3 p-6">
            {example.description ? (
              <p className="w-full text-center text-body-sm text-on-surface-variant">{example.description}</p>
            ) : null}
            <Demo />
          </div>
        </TabsContent>
        <TabsContent value="code" className="m-0">
          <CodeBlock code={example.code} language="tsx" className="rounded-none border-0" />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export function ComponentDetailPage() {
  const { slug = "" } = useParams()
  const component = findComponent(slug)

  if (!component) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <Icon name="widgets" size={32} className="text-on-surface-variant" />
        <h1 className="text-headline-lg text-on-surface">Component not found</h1>
        <p className="text-body text-on-surface-variant">No documentation exists for “{slug}”.</p>
        <Button asChild variant="outline" icon="arrow_back">
          <Link to="/docs/components">Back to components</Link>
        </Button>
      </div>
    )
  }

  return <ComponentArticle component={component} />
}

function ComponentArticle({ component }: { component: ComponentDoc }) {
  const packageName =
    component.importFrom === "@wirtualize/wui-desktop"
      ? "@wirtualize/wui-desktop"
      : component.importFrom === "@wirtualize/wui-core"
        ? "@wirtualize/wui-core"
        : "@wirtualize/wui"
  const index = componentDocs.findIndex((candidate) => candidate.slug === component.slug)
  const previous = componentDocs[index - 1]
  const next = componentDocs[index + 1]
  const primary = component.examples[0]
  const extra = component.examples.slice(1)

  const importCode = `import { ${component.exports
    .map((name) => (name.includes(" ") ? name.split(" ")[0] : name))
    .slice(0, 4)
    .join(", ")} } from "${packageName}"`

  return (
    <article className="flex flex-col gap-8 pb-8">
      <PageHeader
        eyebrow={component.category}
        title={component.title}
        description={component.description}
        badges={
          <>
            <StatusBadge status={component.status} />
            <Badge variant="neutral">{component.exports.length} exports</Badge>
            <Badge variant="outline">{packageName}</Badge>
          </>
        }
      />

      {primary ? (
        <section aria-label="Preview">
          <ExamplePreview example={primary} />
        </section>
      ) : null}

      <section id="installation">
        <SectionHeading
          title="Installation"
          description="Use the registry for copyable source, or install the package once published."
        />
        <div className="flex flex-col gap-3">
          <CodeBlock
            code={`pnpm dlx shadcn@latest add ${registryUrl(component.slug)}`}
            language="bash"
            filename="Terminal"
          />
          <CodeBlock code={`pnpm add ${packageName}`} language="bash" filename="Package" />
          <Callout tone="warning" title="Pre-release">
            The registry URL and npm packages are the intended distribution paths. The npm
            namespace is unpublished and GitHub Pages deployment is pending owner verification;
            local workspace consumption is the verified path today.
          </Callout>
        </div>
      </section>

      <section id="usage">
        <SectionHeading title="Usage" description="Import from the layer that owns the component." />
        <CodeBlock code={`${importCode}\n\n${primary?.code ?? "…"}`} language="tsx" filename="example.tsx" showLineNumbers />
      </section>

      {extra.length > 0 ? (
        <section id="examples">
          <SectionHeading title="Examples" description="More compositions using the same public API." />
          <div className="flex flex-col gap-4">
            {extra.map((example) => (
              <ExamplePreview key={example.title} example={example} />
            ))}
          </div>
        </section>
      ) : null}

      {component.props.length > 0 ? (
        <section id="api">
          <SectionHeading
            title="API reference"
            description="Key props. Components also spread native element attributes where applicable."
          />
          <PropTable props={component.props} caption={`${component.title} props`} />
        </section>
      ) : null}

      <section id="accessibility">
        <SectionHeading title="Accessibility" />
        <ul className="flex flex-col gap-2">
          {component.accessibility.map((item) => (
            <li key={item} className="flex items-start gap-2 text-body text-on-surface-variant">
              <Icon name="check_circle" size={16} className="mt-0.5 shrink-0 text-success" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      {component.keyboard?.length ? (
        <section id="keyboard">
          <SectionHeading title="Keyboard interactions" />
          <div className="overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60">
            <table className="w-full border-collapse text-left">
              <thead className="bg-surface-container/60">
                <tr>
                  <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">Keys</th>
                  <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">Action</th>
                </tr>
              </thead>
              <tbody>
                {component.keyboard.map((binding) => (
                  <tr key={binding.keys} className="border-t border-outline-variant/40">
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-[12px] text-on-surface">{binding.keys}</td>
                    <td className="px-3 py-2 text-body-sm text-on-surface-variant">{binding.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <section id="theming">
        <SectionHeading title="Theming and customization" />
        <div className="docs-prose text-body">
          <p>
            Styling is driven by semantic tokens. Override color, typography, spacing, radius or
            motion variables on a scoped theme container; do not replace component-specific colors.
          </p>
          <CodeBlock
            code={`<ThemeProvider theme="light" density="compact" effects="balanced">\n  <${component.exports[0]?.split(" ")[0] ?? "Component"} />\n</ThemeProvider>`}
            language="tsx"
            filename="theme.tsx"
          />
          {component.theming?.map((item) => <p key={item}>{item}</p>)}
          <p>
            See <Link to="/docs/theming">Theming</Link> and{" "}
            <Link to="/docs/tokens">Design tokens</Link> for the full variable surface.
          </p>
        </div>
      </section>

      {component.limitations?.length ? (
        <section id="limitations">
          <SectionHeading title="Limitations" />
          <Callout tone="info" title="Current boundaries">
            <ul className="m-0">
              {component.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Callout>
        </section>
      ) : null}

      <Separator />

      <nav aria-label="Component pagination" className="flex flex-wrap items-center justify-between gap-3">
        {previous ? (
          <Link
            to={`/docs/components/${previous.slug}`}
            className="wui-focus flex flex-col rounded-[var(--wui-radius-sm)] px-2 py-1 text-left hover:bg-surface-container"
          >
            <span className="text-[11px] text-on-surface-variant">Previous</span>
            <span className="text-body text-on-surface">{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to={`/docs/components/${next.slug}`}
            className="wui-focus ml-auto flex flex-col rounded-[var(--wui-radius-sm)] px-2 py-1 text-right hover:bg-surface-container"
          >
            <span className="text-[11px] text-on-surface-variant">Next</span>
            <span className="text-body text-on-surface">{next.title}</span>
          </Link>
        ) : null}
      </nav>
    </article>
  )
}
