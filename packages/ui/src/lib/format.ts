export const formatBytes = (bytes: number, locale = "en-US"): string => {
  if (!Number.isFinite(bytes) || bytes < 0) return "—"
  if (bytes === 0) return "0 B"
  const units = ["B", "KB", "MB", "GB", "TB"]
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** exponent
  return `${new Intl.NumberFormat(locale, {
    maximumFractionDigits: exponent === 0 ? 0 : value < 10 ? 1 : 0,
  }).format(value)} ${units[exponent]}`
}

export const formatRelativeTime = (
  timestamp: number,
  now = Date.now(),
  locale = "en-US",
): string => {
  const delta = Math.max(0, now - timestamp)
  const minutes = Math.floor(delta / 60_000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(timestamp)
}

export const formatClock = (date: Date, locale = "en-US"): string =>
  new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date)

export const formatDate = (date: Date, locale = "en-US"): string =>
  new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric" }).format(date)
