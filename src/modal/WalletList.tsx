'use client'

import { useLightWallet } from '../context'
import { Icon } from '../icons/Icon'
import { WalletIcon } from './parts'
import { isInjected, useRecentConnectorId, type WalletChoice } from './useWalletChoices'

export function WalletRow({
  choice,
  recentId,
  onSelect,
}: {
  choice: WalletChoice
  recentId?: string | null
  onSelect: (choice: WalletChoice) => void
}) {
  const { labels } = useLightWallet()
  return (
    <button type="button" className="lwk-item" onClick={() => onSelect(choice)}>
      <WalletIcon src={choice.icon} />
      <span className="lwk-item-name">{choice.name}</span>
      {choice.connector.id === recentId ? (
        <span className="lwk-tag lwk-tag--accent">{labels.recent}</span>
      ) : isInjected(choice.connector) ? (
        <span className="lwk-tag lwk-tag--ok">{labels.installed}</span>
      ) : (
        <Icon name="chevron" className="lwk-item-end" />
      )}
    </button>
  )
}

export function WalletList({
  choices,
  onSelect,
  onUsePhone,
  onGetWallet,
}: {
  choices: WalletChoice[]
  onSelect: (choice: WalletChoice) => void
  onUsePhone: (() => void) | null
  onGetWallet: (() => void) | null
}) {
  const { labels } = useLightWallet()
  const recentId = useRecentConnectorId()
  return (
    <>
      <div className="lwk-list">
        {choices.map((choice) => (
          <WalletRow key={choice.key} choice={choice} recentId={recentId} onSelect={onSelect} />
        ))}
        {onUsePhone ? (
          <button type="button" className="lwk-item" onClick={onUsePhone}>
            <span className="lwk-item-glyph">
              <Icon name="qr" size={20} />
            </span>
            <span className="lwk-item-name">{labels.usePhone}</span>
            <span className="lwk-tag">{labels.qrCode}</span>
          </button>
        ) : null}
      </div>
      {onGetWallet ? <GetWalletFooter onGetWallet={onGetWallet} /> : null}
    </>
  )
}

export function GetWalletFooter({ onGetWallet }: { onGetWallet: () => void }) {
  const { labels } = useLightWallet()
  return (
    <div className="lwk-footer">
      <p>{labels.noWalletQuestion}</p>
      <button type="button" className="lwk-pill lwk-pill--accent" onClick={onGetWallet}>
        {labels.getWallet}
      </button>
    </div>
  )
}
