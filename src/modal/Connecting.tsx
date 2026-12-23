'use client'

import { useLightWallet } from '../context'
import { Icon } from '../icons/Icon'
import { fill } from '../labels'
import { QrCode } from '../QrCode'
import { CopyButton, WalletIcon } from './parts'
import type { ConnectAttempt } from './useConnectFlow'

function PairingCode({ uri, isMobile }: { uri: string; isMobile: boolean }) {
  const { labels } = useLightWallet()
  return (
    <>
      <div className="lwk-qr">
        <QrCode value={uri} label={labels.qrCode} />
      </div>
      <p className="lwk-hint">{labels.scanToConnect}</p>
      <div className="lwk-center">
        {isMobile ? (
          <a className="lwk-pill lwk-pill--accent" href={uri}>
            {labels.openWalletApp}
          </a>
        ) : null}
        <CopyButton className="lwk-pill" text={uri} label={labels.copyLink} doneLabel={labels.linkCopied} />
      </div>
    </>
  )
}

export function Connecting({
  attempt,
  isMobile,
  onRetry,
}: {
  attempt: ConnectAttempt
  isMobile: boolean
  onRetry: () => void
}) {
  const { labels } = useLightWallet()
  const { error, phase, uri, wallet } = attempt
  if (uri && phase === 'waiting') return <PairingCode uri={uri} isMobile={isMobile} />

  const isDeclined = error === labels.errorCancelled
  const content = {
    waiting: [fill(labels.continueIn, { wallet: wallet.name }), labels.approveConnection],
    switching: [fill(labels.continueIn, { wallet: wallet.name }), labels.approveSwitch],
    done: [labels.connected, wallet.name],
    failed: [isDeclined ? labels.declined : labels.failed, isDeclined ? labels.declinedText : error],
  }[phase]

  return (
    <div className="lwk-connecting" aria-live="polite">
      <div className="lwk-loader" data-phase={phase}>
        <svg viewBox="0 0 96 96" aria-hidden="true">
          <rect x={2} y={2} width={92} height={92} rx={28} pathLength={100} />
        </svg>
        <WalletIcon src={wallet.icon} size={72} />
        {phase === 'done' ? (
          <span className="lwk-loader-badge">
            <Icon name="check" size={16} />
          </span>
        ) : null}
      </div>
      <strong className="lwk-connecting-title">{content[0]}</strong>
      <p className="lwk-connecting-text">{content[1]}</p>
      {phase === 'failed' ? (
        <button type="button" className="lwk-pill lwk-pill--accent" onClick={onRetry}>
          <Icon name="refresh" size={14} />
          {labels.tryAgain}
        </button>
      ) : null}
    </div>
  )
}
