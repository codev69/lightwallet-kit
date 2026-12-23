'use client'

import { useMemo } from 'react'
import { createQrMatrix } from './qr'

const QUIET_ZONE = 3

export interface QrCodeProps {
  value: string
  label?: string
}

export function QrCode({ value, label = 'QR code' }: QrCodeProps) {
  const matrix = useMemo(() => createQrMatrix(value), [value])
  if (!matrix) return null
  const path = matrix
    .flatMap((row, y) =>
      [...row.map(Number).join('').matchAll(/1+/g)].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`),
    )
    .join('')
  const extent = matrix.length + QUIET_ZONE * 2
  return (
    <svg
      className="lwk-qr-code"
      viewBox={`-${QUIET_ZONE} -${QUIET_ZONE} ${extent} ${extent}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
    >
      <rect x={-QUIET_ZONE} y={-QUIET_ZONE} width={extent} height={extent} fill="#fff" />
      <path d={path} fill="#0b0d12" />
    </svg>
  )
}
