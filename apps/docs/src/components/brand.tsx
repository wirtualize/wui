import * as React from "react"
import { NavLink } from "react-router-dom"
import { Icon } from "@wirtualize/wui"

export function Brand() {
  return (
    <NavLink to="/" className="wui-focus flex items-center gap-2.5 rounded-sm">
      <img
        src={`${import.meta.env.BASE_URL}icon.svg`}
        alt=""
        width={28}
        height={28}
        className="rounded-[var(--wui-radius-sm)]"
      />
      <span className="flex flex-col leading-none">
        <span className="text-title-lg font-semibold tracking-tight text-on-surface">WUI</span>
        <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-on-surface-variant">
          Wirtualize
        </span>
      </span>
    </NavLink>
  )
}

export function GithubLink() {
  return (
    <a
      href="https://github.com/wirtualize/wui"
      target="_blank"
      rel="noreferrer"
      aria-label="WUI on GitHub"
      className="wui-focus inline-flex size-8 items-center justify-center rounded-[var(--wui-radius-sm)] text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
    >
      <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
      </svg>
    </a>
  )
}

export function TopLink({ href, label }: { href: string; label: string }) {
  return (
    <NavLink
      to={href}
      end={href === "/docs"}
      className={({ isActive }) =>
        `wui-focus flex h-8 items-center rounded-[var(--wui-radius-sm)] px-2.5 text-label font-medium ${
          isActive ? "bg-surface-container text-on-surface" : "text-on-surface-variant hover:text-on-surface"
        }`
      }
    >
      {label}
    </NavLink>
  )
}

export { Icon }
