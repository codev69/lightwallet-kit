import type { CSSProperties } from 'react'
import { LABELS, type LightWalletLabels } from './labels'

export function detectMobile(): boolean {
  if (typeof navigator === 'undefined') return false
  if (/Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(navigator.userAgent || '')) return true
  const { userAgentData } = navigator as Navigator & { userAgentData?: { mobile?: boolean } }
  return Boolean(userAgentData?.mobile) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

interface ErrorLike {
  code?: number | string
  name?: string
  shortMessage?: string
  details?: string
  message?: string
  cause?: unknown
}

const CANCELLED_TEXT = /user (rejected|denied|cancel)|rejected by user|request rejected/i

export function errorMessage(error: unknown, labels: LightWalletLabels = LABELS): string {
  const top = error as ErrorLike | undefined
  let current = top
  for (let depth = 0; current && depth < 8; depth += 1) {
    const { code, name } = current
    if (Number(code) === 4001 || code === 'ACTION_REJECTED' || name === 'UserRejectedRequestError') {
      return labels.errorCancelled
    }
    if (code === -32002 || name === 'ResourceUnavailableRpcError') return labels.errorPending
    current = current.cause as ErrorLike | undefined
  }
  if (top?.name === 'ProviderNotFoundError') return labels.errorNotFound
  const text = top?.shortMessage || top?.details || top?.message
  if (text && CANCELLED_TEXT.test(text)) return labels.errorCancelled
  return text || labels.errorUnknown
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    if (typeof document === 'undefined') return false
  }
  const field = document.createElement('textarea')
  field.value = text
  field.readOnly = true
  Object.assign(field.style, { position: 'fixed', top: '0', left: '0', opacity: '0' })
  document.body.appendChild(field)
  field.select()
  field.setSelectionRange(0, text.length)
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    field.remove()
  }
}

export function formatBalance(
  balance: { formatted: string; symbol: string } | undefined | null,
  maxDigits?: number,
): string | null {
  if (!balance) return null
  const amount = Number(balance.formatted)
  if (!Number.isFinite(amount)) return `${balance.formatted} ${balance.symbol}`
  const digits = maxDigits ?? (amount !== 0 && amount < 1 ? 6 : 4)
  return `${amount.toLocaleString('en', { maximumFractionDigits: digits })} ${balance.symbol}`
}

export function shortAddress(address: string | undefined, start = 6, end = 4): string {
  if (!address) return ''
  if (address.length <= start + end + 1) return address
  return `${address.slice(0, start)}…${address.slice(-end)}`
}

export function avatarStyle(address: string): CSSProperties {
  const hex = (address || '0x000000000000').toLowerCase()
  const from = parseInt(hex.slice(2, 8), 16) % 360
  const to = parseInt(hex.slice(-6), 16) % 360
  return {
    background: `radial-gradient(circle at 30% 25%, hsl(${from} 90% 70%), hsl(${to} 80% 45%) 70%)`,
  }
}

export function toBase64(text: string): string {
  return btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(''))
}

export const walletId = ({ id, name }: { id?: string; name?: string }): string =>
  id ??
  String(name ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')

export function readPath(source: unknown, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], source)
}

const CONNECT_PARAM = 'lwk=connect'

export function withConnectParam(url: string): string {
  const [page, ...hash] = url.split('#')
  return [`${page}${page.includes('?') ? '&' : '?'}${CONNECT_PARAM}`, ...hash].join('#')
}

export function withoutConnectParam(url: string): string {
  return url.replace(/([?&])lwk=connect(&|(?=#|$))/, (_, before: string, after: string) => (after ? before : ''))
}
