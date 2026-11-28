import * as React from "react"
import {
  AppHeader,
  AppLayout,
  Badge,
  Button,
  Icon,
  KeyboardShortcut,
  StatusBar,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast,
} from "@wirtualize/wui"
import type { DesktopAppProps } from "@wirtualize/wui-desktop"
import { demoDocuments, type DemoDocument } from "./data"

interface DocumentState extends DemoDocument {
  dirty: boolean
}

const initialDocuments = (): DocumentState[] =>
  demoDocuments.map((document) => ({ ...document, dirty: false }))

const countWords = (value: string): number => {
  const trimmed = value.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

export function EditorApp({ windowId }: DesktopAppProps) {
  const [documents, setDocuments] = React.useState<DocumentState[]>(initialDocuments)
  const [activeId, setActiveId] = React.useState(demoDocuments[0]?.id ?? "")
  const [wordWrap, setWordWrap] = React.useState(true)
  const [cursor, setCursor] = React.useState({ line: 1, column: 1 })
  const { toast } = useToast()

  const activeDocument = documents.find((document) => document.id === activeId) ?? documents[0]

  if (!activeDocument) {
    return null
  }

  const words = countWords(activeDocument.content)
  const characters = activeDocument.content.length
  const lines = activeDocument.content.split("\n").length

  const updateDocument = (id: string, content: string) => {
    setDocuments((current) =>
      current.map((document) =>
        document.id === id ? { ...document, content, dirty: true } : document,
      ),
    )
  }

  const saveActiveDocument = () => {
    setDocuments((current) =>
      current.map((document) =>
        document.id === activeDocument.id ? { ...document, dirty: false } : document,
      ),
    )
    toast({
      title: "Document saved",
      description: `${activeDocument.name} stays in this demo session. No file was written to disk.`,
      tone: "success",
    })
  }

  return (
    <AppLayout
      header={
        <AppHeader
          icon="edit_note"
          title={activeDocument.name}
          subtitle={`${activeDocument.language} · Fixture document`}
          actions={
            <>
              <Badge variant={activeDocument.dirty ? "warning" : "neutral"} dot>
                {activeDocument.dirty ? "Unsaved changes" : "Saved"}
              </Badge>
              <div className="hidden items-center gap-2 @[640px]:flex">
                <label htmlFor="editor-word-wrap" className="text-body-sm text-on-surface-variant">
                  Word wrap
                </label>
                <Switch
                  id="editor-word-wrap"
                  checked={wordWrap}
                  onCheckedChange={setWordWrap}
                  aria-label="Wrap long lines"
                />
              </div>
              <span className="hidden @[760px]:flex">
                <KeyboardShortcut binding="Mod+S" />
              </span>
              <Button size="sm" icon="save" onClick={saveActiveDocument}>
                Save document
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          leading={
            <span className="flex items-center gap-1.5">
              <Icon name="science" size={14} />
              Fixture
            </span>
          }
          trailing={
            <span className={activeDocument.dirty ? "text-warning" : "text-on-surface-variant"}>
              {activeDocument.dirty ? "Unsaved changes" : "Saved in demo"}
            </span>
          }
        >
          <span className="tabular">
            Ln {cursor.line}, Col {cursor.column}
          </span>
          <span className="tabular">{words} words</span>
          <span className="tabular">{characters} characters</span>
          <span className="tabular">{lines} lines</span>
        </StatusBar>
      }
      data-window-id={windowId}
    >
      <Tabs
        value={activeDocument.id}
        onValueChange={(value) => {
          setActiveId(value)
          setCursor({ line: 1, column: 1 })
        }}
        className="flex min-h-0 flex-1 flex-col bg-surface-container-lowest"
      >
        <div className="flex h-10 shrink-0 items-center gap-2 border-b border-outline-variant/60 px-2">
          <TabsList
            variant="underline"
            className="h-10 min-w-0 flex-1 justify-start gap-3 border-b-0"
          >
            {documents.map((document) => (
              <TabsTrigger key={document.id} value={document.id} className="gap-1.5">
                <Icon name="description" size={14} />
                <span className="max-w-40 truncate">{document.name}</span>
                {document.dirty ? (
                  <>
                    <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />
                    <span className="sr-only">Unsaved changes</span>
                  </>
                ) : null}
              </TabsTrigger>
            ))}
          </TabsList>
          <span className="hidden shrink-0 pr-1 text-body-sm text-on-surface-variant @[620px]:inline">
            {documents.length} fixture documents
          </span>
        </div>

        {documents.map((document) => (
          <TabsContent
            key={document.id}
            value={document.id}
            className="mt-0 flex min-h-0 flex-1 flex-col data-[state=inactive]:hidden"
          >
            <DocumentEditor
              key={document.id}
              document={document}
              wordWrap={wordWrap}
              onChange={(content) => updateDocument(document.id, content)}
              onSave={saveActiveDocument}
              onCursorChange={setCursor}
            />
          </TabsContent>
        ))}
      </Tabs>
    </AppLayout>
  )
}

function DocumentEditor({
  document,
  wordWrap,
  onChange,
  onSave,
  onCursorChange,
}: {
  document: DocumentState
  wordWrap: boolean
  onChange: (content: string) => void
  onSave: () => void
  onCursorChange: (cursor: { line: number; column: number }) => void
}) {
  const [scrollTop, setScrollTop] = React.useState(0)
  const lineCount = document.content.split("\n").length

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden bg-surface-container-lowest">
      <div
        aria-hidden
        className="w-12 shrink-0 overflow-hidden border-r border-outline-variant/50 bg-surface-container-low py-2 text-right"
      >
        <div style={{ transform: `translateY(-${scrollTop}px)` }}>
          {Array.from({ length: lineCount }, (_, index) => (
            <div
              key={index}
              className="h-[18px] pr-2 font-mono text-mono-md tabular text-on-surface-variant"
            >
              {index + 1}
            </div>
          ))}
        </div>
      </div>
      <textarea
        value={document.content}
        onChange={(event) => onChange(event.target.value)}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        onSelect={(event) => {
          const target = event.currentTarget
          const beforeCaret = target.value.slice(0, target.selectionStart)
          const nextLine = beforeCaret.split("\n").length
          const lastBreak = beforeCaret.lastIndexOf("\n")
          onCursorChange({ line: nextLine, column: beforeCaret.length - lastBreak })
        }}
        onKeyDown={(event) => {
          if (event.key.toLowerCase() === "s" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault()
            onSave()
          }
        }}
        wrap={wordWrap ? "soft" : "off"}
        spellCheck={false}
        aria-label={`Edit ${document.name}`}
        className="wui-focus wui-scroll min-h-0 flex-1 resize-none border-0 bg-transparent px-2 py-2 font-mono text-mono-md text-on-surface"
      />
    </div>
  )
}
