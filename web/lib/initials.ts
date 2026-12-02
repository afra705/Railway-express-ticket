export function getInitials(name?: string | null, fallback?: string | null) {
  const source = name?.trim() || fallback?.trim()

  if (!source) return "?"

  const parts = source.split(/\s+/)

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}
