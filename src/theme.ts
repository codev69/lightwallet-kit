import type { CSSProperties } from 'react'
import type { LightWalletTheme, LightWalletThemeColors, ThemeMode } from './types'

const toLength = (value: number | string) => (typeof value === 'number' ? `${value}px` : value)

function hexToRgb(color: string): [number, number, number] | null {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(color).trim())
  if (!match) return null
  let hex = match[1]
  if (hex.length === 3) hex = hex.replace(/./g, (c) => c + c)
  const n = parseInt(hex, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function readableOn(color: string): string | undefined {
  const rgb = hexToRgb(color)
  if (!rgb) return undefined
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance > 0.3 ? '#0b0d12' : '#ffffff'
}

const COLORS: Record<Exclude<keyof LightWalletThemeColors, 'accentForeground'>, string> = {
  accent: 'accent',
  background: 'bg',
  foreground: 'fg',
  muted: 'muted',
  surface: 'surface',
  border: 'border',
  danger: 'danger',
  success: 'success',
  overlay: 'overlay',
}

const toTheme = (theme: LightWalletTheme | ThemeMode | undefined): LightWalletTheme =>
  typeof theme === 'string' ? { mode: theme } : theme || {}

export function mergeTheme(
  base: LightWalletTheme | ThemeMode | undefined,
  patch: LightWalletTheme | ThemeMode | undefined,
): LightWalletTheme {
  const a = toTheme(base)
  const b = toTheme(patch)
  return {
    ...a,
    ...b,
    dark: { ...a.dark, ...b.dark },
    light: { ...a.light, ...b.light },
  }
}

export function resolveTheme(theme: LightWalletTheme | ThemeMode | undefined): {
  mode: ThemeMode
  style: CSSProperties
} {
  const t = toTheme(theme)
  const mode: ThemeMode = t.mode === 'light' || t.mode === 'auto' ? t.mode : 'dark'
  const style: Record<string, string> = {}
  const set = (name: string, value: string | number | undefined) => {
    if (value != null && value !== '') style[name] = String(value)
  }

  for (const scheme of ['dark', 'light'] as const) {
    const colors = t[scheme] ?? {}
    for (const [key, name] of Object.entries(COLORS)) {
      const color = key as keyof typeof COLORS
      set(`--lwk-${scheme}-${name}`, colors[color] || t[color])
    }
    const accent = colors.accent || t.accent
    set(
      `--lwk-${scheme}-accent-fg`,
      colors.accentForeground ||
        (colors.accent ? undefined : t.accentForeground) ||
        (accent ? readableOn(accent) : undefined),
    )
  }

  set('--lwk-font', t.fontFamily)
  set('--lwk-font-size', t.fontSize != null ? toLength(t.fontSize) : undefined)
  set('--lwk-width', t.width != null ? toLength(t.width) : undefined)
  set('--lwk-radius', t.radius != null ? toLength(t.radius) : undefined)
  set('--lwk-button-radius', t.buttonRadius != null ? toLength(t.buttonRadius) : undefined)
  set('--lwk-z', t.zIndex)

  return { mode, style: style as CSSProperties }
}
