import * as React from "react"
import { AppHeader, Badge, Button, IconButton, Kbd, StatusBar } from "@wirtualize/wui"
import type { DesktopAppProps } from "@wirtualize/wui-desktop"

type Operator = "+" | "-" | "*" | "/"
type Token =
  { type: "number"; value: number } | { type: "operator"; value: Operator } | { type: "percent" }

const isOperator = (value: string): value is Operator =>
  value === "+" || value === "-" || value === "*" || value === "/"

const tokenize = (input: string): Token[] | null => {
  const tokens: Token[] = []
  let index = 0

  while (index < input.length) {
    const character = input.charAt(index)
    if (character === " ") {
      index += 1
      continue
    }
    if (character === "." || (character >= "0" && character <= "9")) {
      let dots = 0
      const start = index
      while (index < input.length) {
        const next = input.charAt(index)
        if (next === ".") dots += 1
        else if (next < "0" || next > "9") break
        index += 1
      }
      if (dots > 1) return null
      const text = input.slice(start, index)
      if (text === ".") return null
      const value = Number(text)
      if (!Number.isFinite(value)) return null
      tokens.push({ type: "number", value })
      continue
    }
    if (isOperator(character)) {
      tokens.push({ type: "operator", value: character })
      index += 1
      continue
    }
    if (character === "%") {
      tokens.push({ type: "percent" })
      index += 1
      continue
    }
    return null
  }

  return tokens
}

/** Small recursive-descent parser. It never evaluates strings as JavaScript. */
class ExpressionParser {
  private readonly tokens: Token[]
  private index = 0

  constructor(tokens: Token[]) {
    this.tokens = tokens
  }

  parse(): number {
    const value = this.parseExpression()
    if (this.index < this.tokens.length) throw new Error("Invalid expression")
    return value
  }

  private peek(): Token | undefined {
    return this.tokens[this.index]
  }

  private consume(): Token | undefined {
    const token = this.tokens[this.index]
    this.index += 1
    return token
  }

  private parseExpression(): number {
    let value = this.parseTerm()
    for (;;) {
      const token = this.peek()
      if (token?.type !== "operator" || (token.value !== "+" && token.value !== "-")) break
      this.consume()
      const right = this.parseTerm()
      value = token.value === "+" ? value + right : value - right
    }
    return value
  }

  private parseTerm(): number {
    let value = this.parseUnary()
    for (;;) {
      const token = this.peek()
      if (token?.type !== "operator" || (token.value !== "*" && token.value !== "/")) break
      this.consume()
      const right = this.parseUnary()
      if (token.value === "/" && right === 0) throw new Error("Cannot divide by zero")
      value = token.value === "*" ? value * right : value / right
    }
    return value
  }

  private parseUnary(): number {
    const token = this.peek()
    if (token?.type === "operator" && (token.value === "+" || token.value === "-")) {
      this.consume()
      const value = this.parseUnary()
      return token.value === "-" ? -value : value
    }
    return this.parsePostfix()
  }

  private parsePostfix(): number {
    let value = this.parsePrimary()
    while (this.peek()?.type === "percent") {
      this.consume()
      value /= 100
    }
    return value
  }

  private parsePrimary(): number {
    const token = this.consume()
    if (token?.type !== "number") throw new Error("Invalid expression")
    return token.value
  }
}

const formatNumber = (value: number): string => {
  if (!Number.isFinite(value)) return "Error"
  const magnitude = Math.abs(value)
  if (magnitude !== 0 && (magnitude >= 1_000_000_000_000 || magnitude < 0.000001)) {
    return value.toExponential(6)
  }
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 10 }).format(value)
}

const prettyExpression = (value: string): string =>
  value
    .replace(/\*/g, " × ")
    .replace(/\//g, " ÷ ")
    .replace(/\+/g, " + ")
    .replace(/-/g, " − ")
    .replace(/\s+/g, " ")
    .trim()

const prepareExpression = (value: string): string => {
  let cleaned = value.trim()
  while (cleaned.length > 0 && /[+\-*/]$/.test(cleaned)) cleaned = cleaned.slice(0, -1)
  return cleaned
}

const evaluateExpression = (raw: string): { value: number } | { error: string } => {
  const tokens = tokenize(raw)
  if (!tokens || tokens.length === 0) return { error: "Enter a calculation" }
  try {
    const value = new ExpressionParser(tokens).parse()
    if (!Number.isFinite(value)) return { error: "Result is not a finite number" }
    return { value }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Invalid expression" }
  }
}

interface HistoryEntry {
  id: string
  expression: string
  result: string
}

export function CalculatorApp({ windowId }: DesktopAppProps) {
  const [input, setInput] = React.useState("")
  const [result, setResult] = React.useState<string | null>(null)
  const [lastExpression, setLastExpression] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [justEvaluated, setJustEvaluated] = React.useState(false)
  const [history, setHistory] = React.useState<HistoryEntry[]>([])
  const historyCounter = React.useRef(0)

  const display = error ? "Error" : (result ?? (input ? prettyExpression(input) : "0"))
  const caption = error
    ? error
    : result && lastExpression
      ? `${lastExpression} =`
      : "Ready · fixture calculator"

  const clear = () => {
    setInput("")
    setResult(null)
    setLastExpression(null)
    setError(null)
    setJustEvaluated(false)
  }

  const appendDigit = (digit: string) => {
    setError(null)
    if (justEvaluated) {
      setInput(digit)
      setResult(null)
      setLastExpression(null)
      setJustEvaluated(false)
      return
    }
    setResult(null)
    setInput((current) => {
      if (current.endsWith("%")) return current
      return `${current}${digit}`
    })
  }

  const appendDecimal = () => {
    setError(null)
    if (justEvaluated) {
      setInput("0.")
      setResult(null)
      setLastExpression(null)
      setJustEvaluated(false)
      return
    }
    setResult(null)
    setInput((current) => {
      if (current.endsWith("%")) return current
      const lastNumber = current.split(/[+\-*/%]/).pop() ?? ""
      if (lastNumber.includes(".")) return current
      if (!lastNumber) return `${current}0.`
      return `${current}.`
    })
  }

  const appendOperator = (operator: Operator) => {
    setError(null)
    setResult(null)
    setLastExpression(null)
    setJustEvaluated(false)
    setInput((current) => {
      if (!current) return operator === "-" ? "-" : `0${operator}`
      const withoutTrailing = current.replace(/[+\-*/]+$/, "")
      return `${withoutTrailing}${operator}`
    })
  }

  const appendPercent = () => {
    setError(null)
    if (justEvaluated) {
      setResult(null)
      setLastExpression(null)
      setJustEvaluated(false)
    }
    setInput((current) => {
      if (current.endsWith("%")) return current
      return current ? `${current}%` : "0%"
    })
  }

  const toggleSign = () => {
    setError(null)
    setResult(null)
    setLastExpression(null)
    setJustEvaluated(false)
    setInput((current) => {
      if (!current) return "-"
      const match = current.match(/(\d*\.?\d+)$/)
      if (!match || match.index === undefined) return current
      const start = match.index
      const before = current.slice(0, start)
      if (before.endsWith("-")) {
        const previous = before.charAt(before.length - 2)
        if (before.length === 1 || isOperator(previous)) {
          return `${before.slice(0, -1)}${current.slice(start)}`
        }
      }
      return `${before}-${current.slice(start)}`
    })
  }

  const backspace = () => {
    setError(null)
    if (justEvaluated) {
      clear()
      return
    }
    setResult(null)
    setInput((current) => current.slice(0, -1))
  }

  const evaluate = () => {
    const prepared = prepareExpression(input)
    const outcome = evaluateExpression(prepared)
    if ("error" in outcome) {
      setError(outcome.error)
      setResult(null)
      return
    }
    const formatted = formatNumber(outcome.value)
    historyCounter.current += 1
    setHistory((current) =>
      [
        {
          id: `calculation-${historyCounter.current}`,
          expression: prettyExpression(prepared),
          result: formatted,
        },
        ...current,
      ].slice(0, 6),
    )
    setInput(String(outcome.value))
    setResult(formatted)
    setLastExpression(prettyExpression(prepared))
    setError(null)
    setJustEvaluated(true)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    if (target.tagName === "BUTTON" && (event.key === "Enter" || event.key === " ")) return

    if (event.key >= "0" && event.key <= "9") {
      event.preventDefault()
      appendDigit(event.key)
      return
    }
    if (event.key === "." || event.key === ",") {
      event.preventDefault()
      appendDecimal()
      return
    }
    if (isOperator(event.key)) {
      event.preventDefault()
      appendOperator(event.key)
      return
    }
    if (event.key === "%") {
      event.preventDefault()
      appendPercent()
      return
    }
    if (event.key === "Enter" || event.key === "=") {
      event.preventDefault()
      evaluate()
    } else if (event.key === "Escape" || event.key === "Delete") {
      event.preventDefault()
      clear()
    } else if (event.key === "Backspace") {
      event.preventDefault()
      backspace()
    }
  }

  return (
    <div
      data-window-id={windowId}
      tabIndex={0}
      role="group"
      aria-label="Calculator keypad"
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => {
        const target = event.target as HTMLElement
        if (!target.closest("button, input")) event.currentTarget.focus({ preventScroll: true })
      }}
      className="flex h-full min-h-0 flex-col bg-surface-container-lowest outline-none"
    >
      <AppHeader
        icon="calculate"
        title="Calculator"
        subtitle="Fixture · safe parser"
        actions={
          <Badge variant="neutral" dot>
            Demo
          </Badge>
        }
      />
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 p-2.5">
        <div className="rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-low px-3 py-2 text-right">
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-body-sm text-on-surface-variant">{caption}</p>
            <IconButton
              icon="backspace"
              label="Backspace"
              size="icon-sm"
              onClick={backspace}
              disabled={!input && !result && !error}
            />
          </div>
          <div className="mt-1 overflow-hidden">
            <span className="block truncate font-mono text-[28px] leading-8 tabular text-on-surface">
              {display}
            </span>
          </div>
        </div>

        <div className="wui-scroll min-h-12 flex-1 overflow-y-auto rounded-[var(--wui-radius-md)] border border-outline-variant/50 bg-surface-container/40">
          <div className="flex h-7 items-center justify-between border-b border-outline-variant/50 px-2.5">
            <span className="text-label text-on-surface-variant">History</span>
            <span className="text-body-sm text-on-surface-variant">Last 6</span>
          </div>
          {history.length === 0 ? (
            <p className="px-2.5 py-1.5 text-body-sm text-on-surface-variant">
              Completed calculations appear here.
            </p>
          ) : (
            <ol className="flex flex-col p-1">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-[var(--wui-radius-sm)] px-1.5 py-1 text-body-sm hover:bg-surface-container"
                >
                  <span className="min-w-0 truncate text-on-surface-variant">
                    {entry.expression}
                  </span>
                  <span className="shrink-0 tabular text-on-surface">= {entry.result}</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="grid grid-cols-4 gap-1">
          <Button
            variant="subtle"
            size="lg"
            onClick={clear}
            className="w-full px-0 text-body"
            aria-label="Clear calculator"
          >
            Clear
          </Button>
          <Button
            variant="subtle"
            size="lg"
            onClick={toggleSign}
            className="w-full px-0"
            aria-label="Toggle sign"
          >
            ±
          </Button>
          <Button
            variant="subtle"
            size="lg"
            onClick={appendPercent}
            className="w-full px-0"
            aria-label="Percent"
          >
            %
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => appendOperator("/")}
            className="w-full px-0"
            aria-label="Divide"
          >
            ÷
          </Button>

          {["7", "8", "9"].map((digit) => (
            <Button
              key={digit}
              variant="subtle"
              size="lg"
              onClick={() => appendDigit(digit)}
              className="w-full px-0"
            >
              {digit}
            </Button>
          ))}
          <Button
            variant="secondary"
            size="lg"
            onClick={() => appendOperator("*")}
            className="w-full px-0"
            aria-label="Multiply"
          >
            ×
          </Button>

          {["4", "5", "6"].map((digit) => (
            <Button
              key={digit}
              variant="subtle"
              size="lg"
              onClick={() => appendDigit(digit)}
              className="w-full px-0"
            >
              {digit}
            </Button>
          ))}
          <Button
            variant="secondary"
            size="lg"
            onClick={() => appendOperator("-")}
            className="w-full px-0"
            aria-label="Subtract"
          >
            −
          </Button>

          {["1", "2", "3"].map((digit) => (
            <Button
              key={digit}
              variant="subtle"
              size="lg"
              onClick={() => appendDigit(digit)}
              className="w-full px-0"
            >
              {digit}
            </Button>
          ))}
          <Button
            variant="secondary"
            size="lg"
            onClick={() => appendOperator("+")}
            className="w-full px-0"
            aria-label="Add"
          >
            +
          </Button>

          <Button
            variant="subtle"
            size="lg"
            onClick={() => appendDigit("0")}
            className="col-span-2 w-full px-0"
          >
            0
          </Button>
          <Button
            variant="subtle"
            size="lg"
            onClick={appendDecimal}
            className="w-full px-0"
            aria-label="Decimal point"
          >
            .
          </Button>
          <Button variant="default" size="lg" onClick={evaluate} className="w-full px-0">
            Equals
          </Button>
        </div>
      </div>
      <StatusBar
        leading={
          <span className="flex items-center gap-1">
            <Kbd>Esc</Kbd> clear
          </span>
        }
        trailing={
          <span className="flex items-center gap-1">
            <Kbd>Enter</Kbd> equals
          </span>
        }
      >
        <span>Safe parser</span>
      </StatusBar>
    </div>
  )
}
