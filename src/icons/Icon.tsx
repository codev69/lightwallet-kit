'use client'

import type { CSSProperties } from 'react'
import { UI_ICONS } from './index'

export interface IconProps {
  name: keyof typeof UI_ICONS
  size?: number
  className?: string
}

export function Icon({ name, size = 18, className }: IconProps) {
  const style = {
    width: size,
    height: size,
    '--lwk-glyph': `url("${UI_ICONS[name].replace(/"/g, '%22')}")`,
  } as CSSProperties
  return <span className={className ? `lwk-glyph ${className}` : 'lwk-glyph'} style={style} aria-hidden="true" />
}
