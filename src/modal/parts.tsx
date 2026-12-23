'use client'

import { useEffect, useState } from 'react'
import { useLightWallet } from '../context'
import { Icon } from '../icons/Icon'
import { copyText } from '../utils'

export function WalletIcon({ src, size = 40 }: { src?: string | null; size?: number }) {
  const box = { width: size, height: size }
  if (!src) {
    return (
      <span className="lwk-icon lwk-icon--empty" style={box} aria-hidden="true">
        <Icon name="wallet" size={Math.round(size / 2)} />
      </span>
    )
  }
  return (
    <img className="lwk-icon" src={src} alt="" width={size} height={size} style={box} decoding="async" draggable={false} />
  )
}

export function ChainIcon({ src, name, size = 32 }: { src?: string; name?: string; size?: number }) {
  if (src) return <WalletIcon src={src} size={size} />
  return (
    <span
      className="lwk-icon lwk-icon--letter"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
      aria-hidden="true"
    >
      {(name || '?').trim().charAt(0).toUpperCase()}
    </span>
  )
}

export function CopyButton({
  text,
  label,
  doneLabel,
  className,
  iconSize = 15,
}: {
  text: string
  label: string
  doneLabel: string
  className: string
  iconSize?: number
}) {
  const { labels, report } = useLightWallet()
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), 2000)
    return () => clearTimeout(timer)
  }, [result])

  async function copy() {
    const copied = await copyText(text)
    setResult(copied ? 'copied' : 'failed')
    if (!copied) report(labels.errorCopy, null)
  }

  return (
    <button type="button" className={className} onClick={() => void copy()}>
      <Icon name={result === 'copied' ? 'check' : result === 'failed' ? 'alert' : 'copy'} size={iconSize} />
      <span aria-live="polite">{result === 'copied' ? doneLabel : label}</span>
    </button>
  )
}
