'use client'

import { useLightWallet } from '../context'
import { Icon } from '../icons/Icon'
import { WalletIcon } from './parts'

export function GetWallet({ isNoneFound }: { isNoneFound: boolean }) {
  const { labels, wallets } = useLightWallet()
  return (
    <>
      {isNoneFound ? (
        <div className="lwk-empty">
          <span className="lwk-empty-icon">
            <Icon name="wallet" size={26} />
          </span>
          <strong>{labels.noWalletFound}</strong>
          <p>{labels.noWalletFoundText}</p>
        </div>
      ) : (
        <p className="lwk-hint">{labels.getText}</p>
      )}
      <div className="lwk-list">
        {wallets
          .filter(({ installUrl }) => installUrl)
          .map(({ id, icon, installUrl, name }) => (
            <a key={id} className="lwk-item" href={installUrl} target="_blank" rel="noopener noreferrer" draggable={false}>
              <WalletIcon src={icon} />
              <span className="lwk-item-name">{name}</span>
              <span className="lwk-tag">{labels.get}</span>
            </a>
          ))}
      </div>
    </>
  )
}
