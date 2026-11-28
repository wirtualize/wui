import * as React from "react"
import { Icon } from "@wirtualize/wui"
import { cn } from "@wirtualize/wui"

export interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  code: string
  language?: string
  filename?: string
  showLineNumbers?: boolean
  compact?: boolean
}

/** Lightweight code surface with copy-to-clipboard. No runtime highlighter. */
export function CodeBlock({
  code,
  language,
  filename,
  showLineNumbers = false,
  compact = false,
  className,
  ...props
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false)
  const timeout = React.useRef<number | null>(null)

  React.useEffect(
    () => () => {
      if (timeout.current) window.clearTimeout(timeout.current)
    },
    [],
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      if (timeout.current) window.clearTimeout(timeout.current)
      timeout.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable */
    }
  }

  const lines = code.replace(/\n$/, "").split("\n")

  return (
    <div
      data-slot="code-block"
      className={cn(
        "group overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-low",
        className,
      )}
      {...props}
    >
      <div className="flex h-9 items-center gap-2 border-b border-outline-variant/50 bg-surface-container/60 px-3">
        <Icon name="terminal" size={14} className="text-on-surface-variant" />
        <span className="font-mono text-[11px] text-on-surface-variant">
          {filename ?? language ?? "code"}
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy code"}
          className="wui-focus ml-auto flex h-6 items-center gap-1.5 rounded-sm px-1.5 text-[11px] font-medium text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
        >
          <Icon name={copied ? "check" : "content_copy"} size={14} />
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre
        tabIndex={0}
        aria-label={filename ? `Code sample: ${filename}` : "Code sample"}
        className={cn(
          "wui-scroll overflow-x-auto p-3 text-mono-md text-on-surface",
          compact ? "max-h-64" : "",
        )}
      >
        <code>
          {showLineNumbers ? (
            <span className="flex flex-col">
              {lines.map((line, index) => (
                <span key={index} className="flex gap-4">
                  <span aria-hidden className="w-6 shrink-0 select-none text-right text-on-surface-variant">
                    {index + 1}
                  </span>
                  <span className="whitespace-pre">{line || " "}</span>
                </span>
              ))}
            </span>
          ) : (
            <span className="whitespace-pre">{code}</span>
          )}
        </code>
      </pre>
    </div>
  )
}
