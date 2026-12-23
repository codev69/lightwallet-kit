'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLightWallet } from '../context'
import { useWalletAccount, useWalletTheme } from '../hooks'
import { Icon } from '../icons/Icon'
import type { LightWalletContextValue, WalletModalView } from '../types'
import { detectInAppBrowser, detectMobile, withConnectParam } from '../utils'
import { Account } from './Account'
import { Connecting } from './Connecting'
import { GetWallet } from './GetWallet'
import { Guide } from './Guide'
import { LeaveApp } from './LeaveApp'
import { Networks } from './Networks'
import { OpenInWallet } from './OpenInWallet'
import { ScanCode } from './ScanCode'
import { useConnectFlow } from './useConnectFlow'
import { useDialog } from './useDialog'
import { useWalletChoices } from './useWalletChoices'
import { WalletList, WalletRow } from './WalletList'

type Route = 'home' | 'guide' | 'scan' | 'get' | 'networks'

const WELCOME_KEY = 'lightwallet-kit.welcome'

function readFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function writeFlag(key: string): void {
  try {
    window.localStorage.setItem(key, '1')
  } catch {
    return
  }
}

function firstRoutes(
  view: WalletModalView | null,
  showWelcome: LightWalletContextValue['showWelcome'],
  canSkipWelcome: boolean,
): Route[] {
  if (view === 'networks') return ['home', 'networks']
  if (view === 'guide' || view === 'scan' || view === 'get') return [view]
  if (view || canSkipWelcome || !showWelcome) return ['home']
  return showWelcome === 'always' || !readFlag(WELCOME_KEY) ? ['guide'] : ['home']
}

function useSmoothHeight(viewKey: string) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const body = bodyRef.current
    const view = viewRef.current
    const card = body?.parentElement
    if (!body || !view || !card) return
    const sync = () => {
      const available = parseFloat(getComputedStyle(card).maxHeight) - body.offsetTop
      body.style.height = `${view.offsetHeight}px`
      body.toggleAttribute('data-scrolls', view.offsetHeight > available)
    }
    sync()
    body.scrollTop = 0
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(sync)
    observer.observe(view)
    window.addEventListener('resize', sync)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', sync)
    }
  }, [viewKey])

  return { bodyRef, viewRef }
}

export function WalletModal({ isClosing }: { isClosing: boolean }) {
  const {
    close,
    defaultChainId,
    labels,
    showQrCode,
    showThemeToggle,
    showWelcome,
    themeMode,
    themeStyle,
    view,
    wallets,
  } = useLightWallet()
  const { chain, isConnected, status } = useWalletAccount()
  const { resolvedMode, toggleMode } = useWalletTheme()
  const { attempt, cancel, connect, switchingTo, switchNetwork } = useConnectFlow()
  const { installed, others } = useWalletChoices()
  const { cardRef, cardProps, overlayProps } = useDialog(close, isClosing)
  const titleId = useId()

  const [isMobile] = useState(detectMobile)
  const [inApp, setInApp] = useState(() => detectInAppBrowser())
  const [pageUrl] = useState(() => withConnectParam(window.location.href))
  const onlyWallet = isMobile && installed.length === 1 ? installed[0] : null
  const [routes, setRoutes] = useState<Route[]>(() =>
    firstRoutes(view, showWelcome, isConnected || onlyWallet !== null),
  )
  const route = routes[routes.length - 1]
  const triedOnlyWallet = useRef(false)

  const go = (next: Route) =>
    setRoutes((current) => (current.includes(next) ? current.slice(0, current.indexOf(next) + 1) : [...current, next]))
  const goBack = () => (attempt ? cancel() : setRoutes((current) => current.slice(0, -1)))
  const goToGetWallet = () => go('get')

  useEffect(() => {
    if (route === 'guide' || isConnected) writeFlag(WELCOME_KEY)
  }, [isConnected, route])

  useEffect(() => {
    if (!onlyWallet || triedOnlyWallet.current || isClosing || route !== 'home' || status !== 'disconnected') return
    triedOnlyWallet.current = true
    void connect(onlyWallet)
  })

  const choices = [...installed, ...others]
  const linkable = wallets.filter(({ deepLink }) => deepLink)
  const canScan = showQrCode && !isMobile && linkable.length > 0
  const showsList = choices.length > 0 && (!isMobile || installed.length > 0) && !(route === 'scan' && canScan)
  const showsAttempt = attempt && !(isConnected && attempt.phase === 'failed')

  let viewKey: string = route
  let title = labels.connectWallet
  let canGoBack = routes.length > 1
  let content: ReactNode

  if (showsAttempt) {
    viewKey = 'connecting'
    title = attempt.wallet.name
    canGoBack = attempt.phase === 'waiting' || attempt.phase === 'failed'
    content = <Connecting attempt={attempt} isMobile={isMobile} onRetry={() => void connect(attempt.wallet)} />
  } else if (isConnected && route === 'networks') {
    title = labels.networks
    content = (
      <Networks
        currentChainId={chain?.id}
        switchingTo={switchingTo}
        onSelect={async (chainId) => {
          if (await switchNetwork(chainId)) setRoutes(['home'])
        }}
      />
    )
  } else if (isConnected) {
    viewKey = 'account'
    title = labels.account
    canGoBack = false
    content = (
      <Account
        isSwitching={switchingTo != null}
        onSwitchToDefault={() => void switchNetwork(defaultChainId)}
        onShowNetworks={() => go('networks')}
      />
    )
  } else if (route === 'guide') {
    content = <Guide onStart={() => go('home')} onGetWallet={goToGetWallet} />
  } else if (route === 'get') {
    title = labels.getTitle
    content = <GetWallet isNoneFound={false} />
  } else if (showsList) {
    viewKey = 'list'
    content = (
      <WalletList
        choices={choices}
        onSelect={(choice) => void connect(choice)}
        onUsePhone={canScan ? () => go('scan') : null}
        onGetWallet={isMobile ? null : goToGetWallet}
      />
    )
  } else if (isMobile && inApp && linkable.length > 0) {
    viewKey = 'leave'
    content = (
      <LeaveApp pageUrl={pageUrl} onShowWallets={inApp === 'unknown' ? () => setInApp(null) : null}>
        {others.length > 0 ? (
          <div className="lwk-list lwk-list--after">
            {others.map((choice) => (
              <WalletRow key={choice.key} choice={choice} onSelect={(next) => void connect(next)} />
            ))}
          </div>
        ) : null}
      </LeaveApp>
    )
  } else if (isMobile && linkable.length + others.length > 0) {
    viewKey = 'open'
    content = (
      <OpenInWallet
        wallets={linkable}
        others={others}
        pageUrl={pageUrl}
        onSelect={(choice) => void connect(choice)}
      />
    )
  } else if (canScan) {
    viewKey = 'scan'
    title = labels.scanTitle
    content = <ScanCode wallets={linkable} pageUrl={pageUrl} onGetWallet={goToGetWallet} />
  } else {
    title = labels.getTitle
    content = <GetWallet isNoneFound />
  }

  const { bodyRef, viewRef } = useSmoothHeight(viewKey)
  const showsHelp = Boolean(showWelcome) && !isConnected && !showsAttempt && route !== 'guide' && !canGoBack

  useEffect(() => {
    if (!isClosing && !cardRef.current?.contains(document.activeElement)) {
      cardRef.current?.focus({ preventScroll: true })
    }
  }, [viewKey])

  return createPortal(
    <div
      className="lwk-theme lwk-overlay"
      data-lwk-mode={themeMode}
      data-closing={isClosing || undefined}
      style={themeStyle}
      {...overlayProps}
    >
      <div
        ref={cardRef}
        className="lwk-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        {...cardProps}
      >
        <div className="lwk-head">
          <div className="lwk-head-side">
            {canGoBack ? (
              <button type="button" className="lwk-icon-btn" onClick={goBack} aria-label={labels.back}>
                <Icon name="back" />
              </button>
            ) : null}
            {showsHelp ? (
              <button type="button" className="lwk-icon-btn" onClick={() => go('guide')} aria-label={labels.help}>
                <Icon name="help" />
              </button>
            ) : null}
            {showThemeToggle && !canGoBack ? (
              <button
                type="button"
                className="lwk-icon-btn"
                onClick={toggleMode}
                aria-label={resolvedMode === 'dark' ? labels.useLightMode : labels.useDarkMode}
              >
                <Icon name={resolvedMode === 'dark' ? 'sun' : 'moon'} />
              </button>
            ) : null}
          </div>
          <h2 id={titleId} data-quiet={viewKey === 'guide' || undefined}>
            {title}
          </h2>
          <div className="lwk-head-side">
            <button type="button" className="lwk-icon-btn" onClick={close} aria-label={labels.close}>
              <Icon name="close" />
            </button>
          </div>
        </div>
        <div className="lwk-body" ref={bodyRef}>
          <div className="lwk-view" key={viewKey} ref={viewRef}>
            {content}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
