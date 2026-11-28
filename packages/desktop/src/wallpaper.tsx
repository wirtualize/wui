import * as React from "react"
import { cn } from "@wirtualize/wui"
import type { WallpaperVariant } from "./desktop-provider"

export interface WallpaperProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: WallpaperVariant
  /** Optional host-provided image; replaces the generated gradient. */
  src?: string
  overlay?: boolean
}

const variants: WallpaperVariant[] = ["aurora", "dune", "meadow", "graphite"]

/**
 * Expressive desktop wallpaper. The default is generated entirely from WUI
 * tokens so it adapts to light, dark and custom themes without shipped images.
 */
export function Wallpaper({ variant = "aurora", src, overlay = true, className, ...props }: WallpaperProps) {
  const safeVariant = variants.includes(variant) ? variant : "aurora"
  return (
    <div
      aria-hidden
      data-slot="wallpaper"
      data-wallpaper={safeVariant}
      className={cn("wui-wallpaper", !src && `wui-wallpaper-${safeVariant}`, className)}
      style={
        src
          ? {
              backgroundImage: `url(${src})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
      {...props}
    >
      {overlay ? <span className="absolute inset-0 bg-scrim/5" /> : null}
    </div>
  )
}

export { variants as wallpaperVariants }
