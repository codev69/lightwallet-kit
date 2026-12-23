'use client'

import { useLightWallet } from '../context'
import { Icon } from '../icons/Icon'
import { ChainIcon } from './parts'

export function Networks({
  currentChainId,
  switchingTo,
  onSelect,
}: {
  currentChainId: number | undefined
  switchingTo: number | null
  onSelect: (chainId: number) => void
}) {
  const { chainIcons, chains, labels } = useLightWallet()
  return (
    <>
      <p className="lwk-hint">{labels.networksText}</p>
      <div className="lwk-list">
        {chains.map(({ id, name, testnet }) => {
          const isCurrent = id === currentChainId
          const isPending = id === switchingTo
          return (
            <button
              key={id}
              type="button"
              className={isCurrent ? 'lwk-item lwk-item--static' : 'lwk-item'}
              disabled={isCurrent || switchingTo != null}
              onClick={() => onSelect(id)}
              aria-current={isCurrent ? 'true' : undefined}
            >
              <ChainIcon src={chainIcons[id]} name={name} />
              <span className="lwk-item-name">{isPending ? labels.checkWallet : name}</span>
              {testnet ? <span className="lwk-tag">{labels.testnet}</span> : null}
              {isPending ? <span className="lwk-spinner" aria-hidden="true" /> : null}
              {isCurrent ? <Icon name="check" className="lwk-item-check" /> : null}
            </button>
          )
        })}
      </div>
    </>
  )
}
