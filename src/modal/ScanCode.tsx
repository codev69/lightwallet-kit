'use client'

import { useState } from 'react'
import { useLightWallet } from '../context'
import { fill } from '../labels'
import { QrCode } from '../QrCode'
import type { WalletEntry } from '../types'
import { CopyButton, WalletIcon } from './parts'
import { GetWalletFooter } from './WalletList'

export function ScanCode({
  wallets,
  pageUrl,
  onGetWallet,
}: {
  wallets: WalletEntry[]
  pageUrl: string
  onGetWallet: (() => void) | null
}) {
  const { defaultChainId, labels } = useLightWallet()
  const [selectedId, setSelectedId] = useState(wallets[0].id)
  const wallet = wallets.find(({ id }) => id === selectedId) ?? wallets[0]
  const link = wallet.deepLink!(pageUrl, defaultChainId)
  const opensWithCamera = link.startsWith('https:')

  return (
    <>
      <div className="lwk-picker" role="group" aria-label={labels.chooseWallet} data-pan-x="">
        {wallets.map(({ id, icon, name }) => (
          <button
            key={id}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={id === wallet.id}
            onClick={() => setSelectedId(id)}
          >
            <WalletIcon src={icon} />
          </button>
        ))}
      </div>
      <div className="lwk-qr">
        <QrCode value={opensWithCamera ? link : pageUrl} label={labels.qrCode} />
      </div>
      <p className="lwk-hint" aria-live="polite">
        {fill(opensWithCamera ? labels.scanWithCamera : labels.scanWithWallet, { wallet: wallet.name })}
      </p>
      <div className="lwk-center">
        <CopyButton className="lwk-pill" text={pageUrl} label={labels.copyLink} doneLabel={labels.linkCopied} />
      </div>
      {onGetWallet ? <GetWalletFooter onGetWallet={onGetWallet} /> : null}
    </>
  )
}
