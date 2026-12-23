'use client'

import type { ReactNode } from 'react'
import { useLightWallet } from '../context'
import { Icon } from '../icons/Icon'
import { externalBrowserLink } from '../utils'
import { CopyButton } from './parts'

export function LeaveApp({
  pageUrl,
  onShowWallets,
  children,
}: {
  pageUrl: string
  onShowWallets: (() => void) | null
  children?: ReactNode
}) {
  const { labels } = useLightWallet()
  const link = externalBrowserLink(pageUrl)

  return (
    <>
      <div className="lwk-empty">
        <span className="lwk-empty-icon">
          <Icon name="external" size={26} />
        </span>
        <strong>{labels.leaveTitle}</strong>
        <p>{labels.leaveText}</p>
      </div>
      <div className="lwk-center">
        {link ? (
          <a className="lwk-pill lwk-pill--accent" href={link}>
            <Icon name="external" size={15} />
            {labels.openBrowser}
          </a>
        ) : null}
        <CopyButton
          className={link ? 'lwk-pill' : 'lwk-pill lwk-pill--accent'}
          text={pageUrl}
          label={labels.copyLink}
          doneLabel={labels.linkCopied}
        />
      </div>
      {children}
      <div className="lwk-footer">
        <p>{link ? labels.leaveHelp : labels.leaveManually}</p>
        {onShowWallets ? (
          <button type="button" className="lwk-pill" onClick={onShowWallets}>
            {labels.showWallets}
          </button>
        ) : null}
      </div>
    </>
  )
}
