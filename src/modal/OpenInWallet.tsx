'use client'

import { useEffect, useState } from 'react'
import { useLightWallet } from '../context'
import { Icon } from '../icons/Icon'
import { fill } from '../labels'
import type { WalletEntry } from '../types'
import { CopyButton, WalletIcon } from './parts'
import type { WalletChoice } from './useWalletChoices'
import { WalletRow } from './WalletList'

const OPEN_TIMEOUT = 2500

function useOpening() {
  const [opening, setOpening] = useState<{ id: string; isStuck: boolean } | null>(null)
  const id = opening?.id

  useEffect(() => {
    if (!id) return
    const timer = setTimeout(() => setOpening({ id, isStuck: true }), OPEN_TIMEOUT)
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') setOpening(null)
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [id])

  return { opening, start: (next: string) => setOpening({ id: next, isStuck: false }) }
}

export function OpenInWallet({
  wallets,
  others,
  pageUrl,
  onSelect,
}: {
  wallets: WalletEntry[]
  others: WalletChoice[]
  pageUrl: string
  onSelect: (choice: WalletChoice) => void
}) {
  const { defaultChainId, labels } = useLightWallet()
  const { opening, start } = useOpening()

  return (
    <>
      <p className="lwk-hint">{labels.openText}</p>
      <div className="lwk-list">
        {wallets.map(({ id, name, icon, deepLink, installUrl }) => {
          const isOpening = opening?.id === id && !opening.isStuck
          const isStuck = opening?.id === id && opening.isStuck
          return (
            <div key={id}>
              <a
                className="lwk-item"
                href={deepLink!(pageUrl, defaultChainId)}
                rel="noopener noreferrer"
                draggable={false}
                onClick={() => start(id)}
              >
                <WalletIcon src={icon} />
                <span className="lwk-item-name">{name}</span>
                {isOpening ? (
                  <>
                    <span className="lwk-item-end">{labels.opening}</span>
                    <span className="lwk-spinner" aria-hidden="true" />
                  </>
                ) : (
                  <Icon name="chevron" className="lwk-item-end" />
                )}
              </a>
              {isStuck ? (
                <p className="lwk-note" role="status">
                  {fill(labels.openFailed, { wallet: name })}{' '}
                  {installUrl ? (
                    <a href={installUrl} target="_blank" rel="noopener noreferrer">
                      {fill(labels.getNamed, { wallet: name })}
                    </a>
                  ) : null}
                </p>
              ) : null}
            </div>
          )
        })}
        {others.map((choice) => (
          <WalletRow key={choice.key} choice={choice} onSelect={onSelect} />
        ))}
      </div>
      <div className="lwk-footer">
        <p>{labels.openHelp}</p>
        <CopyButton
          className="lwk-pill lwk-pill--accent"
          text={pageUrl}
          label={labels.copyLink}
          doneLabel={labels.linkCopied}
        />
      </div>
    </>
  )
}
