'use client'

import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
const SHEET_QUERY = '(max-width: 540px)'
const DRAG_START = 6
const DRAG_CLOSE = 90
const FLICK_SPEED = 0.5

interface CloseWatcherLike {
  onclose: (() => void) | null
  destroy: () => void
}

interface Drag {
  id: number
  startX: number
  startY: number
  lastY: number
  lastTime: number
  speed: number
  isActive: boolean
}

function lockScroll(): () => void {
  const root = document.documentElement
  const rootStyle = window.getComputedStyle(root)
  const scroller = rootStyle.overflow === 'visible' ? document.body : root
  const previousOverflow = scroller.style.overflow
  const previousPadding = document.body.style.paddingRight
  const scrollbar = window.innerWidth - root.clientWidth
  const hasStableGutter = String(rootStyle.scrollbarGutter ?? '').includes('stable')
  if (scrollbar > 0 && !hasStableGutter) {
    const padding = parseFloat(window.getComputedStyle(document.body).paddingRight) || 0
    document.body.style.paddingRight = `${padding + scrollbar}px`
  }
  scroller.style.overflow = 'hidden'
  return () => {
    scroller.style.overflow = previousOverflow
    document.body.style.paddingRight = previousPadding
  }
}

function watchCloseRequests(close: () => void): () => void {
  const onKeyDown = (event: globalThis.KeyboardEvent) => {
    if (event.key !== 'Escape') return
    event.stopPropagation()
    close()
  }
  document.addEventListener('keydown', onKeyDown)
  const { CloseWatcher } = window as unknown as { CloseWatcher?: new () => CloseWatcherLike }
  const watcher = CloseWatcher ? new CloseWatcher() : null
  if (watcher) watcher.onclose = close
  return () => {
    document.removeEventListener('keydown', onKeyDown)
    watcher?.destroy()
  }
}

export function useDialog(close: () => void, isClosing: boolean) {
  const cardRef = useRef<HTMLDivElement>(null)
  const pressedBackdrop = useRef(false)
  const drag = useRef<Drag | null>(null)
  const ignoreClick = useRef(false)

  useEffect(() => {
    if (isClosing) return
    const previous = document.activeElement as HTMLElement | null
    const unlockScroll = lockScroll()
    const stopWatching = watchCloseRequests(close)
    cardRef.current?.focus({ preventScroll: true })
    return () => {
      stopWatching()
      unlockScroll()
      if (previous?.isConnected) previous.focus?.({ preventScroll: true })
    }
  }, [close, isClosing])

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const card = cardRef.current
    if (event.key !== 'Tab' || !card) return
    const nodes = card.querySelectorAll<HTMLElement>(FOCUSABLE)
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    const active = document.activeElement
    if (event.shiftKey ? active === first || active === card : active === last) {
      event.preventDefault()
      ;(event.shiftKey ? last : first).focus()
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    ignoreClick.current = false
    drag.current = null
    if (event.pointerType === 'mouse' || !event.isPrimary || !window.matchMedia(SHEET_QUERY).matches) return
    if ((event.target as Element).closest('.lwk-body[data-scrolls], [data-pan-x]')) return
    drag.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      speed: 0,
      isActive: false,
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const card = cardRef.current
    const current = drag.current
    if (!card || !current || event.pointerId !== current.id) return
    const distance = event.clientY - current.startY
    if (!current.isActive) {
      if (Math.abs(event.clientX - current.startX) > DRAG_START || distance < -DRAG_START) drag.current = null
      if (!drag.current || distance < DRAG_START) return
      current.isActive = true
      ignoreClick.current = true
      card.setPointerCapture(event.pointerId)
      card.style.transition = 'none'
    }
    const elapsed = event.timeStamp - current.lastTime
    if (elapsed > 0) current.speed = (event.clientY - current.lastY) / elapsed
    current.lastY = event.clientY
    current.lastTime = event.timeStamp
    card.style.transform = `translateY(${Math.max(0, distance)}px)`
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    const card = cardRef.current
    const current = drag.current
    drag.current = null
    if (!card || !current?.isActive || event.pointerId !== current.id) return
    const distance = Math.max(0, current.lastY - current.startY)
    const isFlick = current.speed > FLICK_SPEED && event.timeStamp - current.lastTime < 80
    card.style.transition = ''
    card.style.transform = ''
    if (event.type === 'pointerup' && (distance > DRAG_CLOSE || isFlick)) {
      card.style.setProperty('--lwk-drag', `${distance}px`)
      close()
    }
  }

  return {
    cardRef,
    overlayProps: {
      onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
        pressedBackdrop.current = event.target === event.currentTarget
      },
      onClick: (event: MouseEvent<HTMLDivElement>) => {
        if (event.target === event.currentTarget && pressedBackdrop.current) close()
        pressedBackdrop.current = false
      },
    },
    cardProps: {
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onClickCapture: (event: MouseEvent<HTMLDivElement>) => {
        if (!ignoreClick.current) return
        ignoreClick.current = false
        event.preventDefault()
        event.stopPropagation()
      },
    },
  }
}
