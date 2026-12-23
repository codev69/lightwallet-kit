'use client'

import { useDisconnect } from 'wagmi'
import { useWalletBalance } from '../balance'
import { useLightWallet } from '../context'
import { useWalletAccount } from '../hooks'
import { Icon } from '../icons/Icon'
import { fill } from '../labels'
import { avatarStyle, shortAddress } from '../utils'
import { ChainIcon, CopyButton, WalletIcon } from './parts'
import { toChoice } from './useWalletChoices'

function Balance() {
  const { labels } = useLightWallet()
  const { displayBalance, isError, isRefreshing, refresh } = useWalletBalance()
  return (
    <div className="lwk-balance" translate="no">
      <span aria-live="polite">{displayBalance ?? (isError ? labels.balanceError : labels.balanceLoading)}</span>
      <button
        type="button"
        className="lwk-icon-btn lwk-icon-btn--sm"
        data-busy={isRefreshing || undefined}
        disabled={isRefreshing}
        onClick={() => void refresh()}
        aria-label={labels.refreshBalance}
      >
        <Icon name="refresh" size={14} />
      </button>
    </div>
  )
}

export function Account({
  isSwitching,
  onSwitchToDefault,
  onShowNetworks,
}: {
  isSwitching: boolean
  onSwitchToDefault: () => void
  onShowNetworks: () => void
}) {
  const { chainIcons, chains, close, defaultChain, defaultChainId, explorerFor, labels, showBalance, wallets } =
    useLightWallet()
  const { address, chain, chainId, connector, wrongNetwork } = useWalletAccount()
  const { disconnect } = useDisconnect()
  if (!address) return null

  const wallet = connector ? toChoice(connector, wallets) : null
  const explorer = explorerFor(chain?.id ?? defaultChainId)
  const hasSeveralChains = chains.length > 1
  const defaultNetwork = { network: defaultChain?.name ?? String(defaultChainId) }
  const canChangeNetwork = wrongNetwork || hasSeveralChains

  let networkLabel = chain?.name ?? String(chainId ?? '')
  if (isSwitching) networkLabel = labels.checkWallet
  else if (wrongNetwork) networkLabel = hasSeveralChains ? labels.chooseNetwork : fill(labels.switchTo, defaultNetwork)

  return (
    <div className="lwk-account">
      <div className="lwk-avatar" style={avatarStyle(address)}>
        {wallet?.icon ? (
          <span className="lwk-avatar-badge">
            <WalletIcon src={wallet.icon} size={24} />
          </span>
        ) : null}
      </div>
      <span className="lwk-address" translate="no" title={address}>
        {shortAddress(address)}
      </span>
      {showBalance && !wrongNetwork ? <Balance /> : null}

      <div className="lwk-actions">
        <CopyButton
          className="lwk-action"
          text={address}
          label={labels.copyAddress}
          doneLabel={labels.addressCopied}
          iconSize={18}
        />
        {explorer ? (
          <a
            className="lwk-action"
            href={`${explorer.url.replace(/\/+$/, '')}/address/${address}`}
            target="_blank"
            rel="noopener noreferrer"
            draggable={false}
          >
            <Icon name="external" size={18} />
            <span>{explorer.name || labels.explorer}</span>
          </a>
        ) : null}
      </div>

      {wrongNetwork ? (
        <div className="lwk-warn" role="alert">
          <Icon name="alert" size={18} />
          <div>
            <strong>{labels.wrongNetwork}</strong>
            <p>{hasSeveralChains ? labels.unsupportedNetworkText : fill(labels.wrongNetworkText, defaultNetwork)}</p>
          </div>
        </div>
      ) : null}

      <div className="lwk-list">
        <button
          type="button"
          className={`lwk-item${wrongNetwork ? ' lwk-item--danger' : canChangeNetwork ? '' : ' lwk-item--static'}`}
          disabled={!canChangeNetwork || isSwitching}
          onClick={hasSeveralChains ? onShowNetworks : onSwitchToDefault}
        >
          <ChainIcon src={chain && chainIcons[chain.id]} name={wrongNetwork ? '!' : chain?.name} />
          <span className="lwk-item-name">{networkLabel}</span>
          {isSwitching ? (
            <span className="lwk-spinner" aria-hidden="true" />
          ) : canChangeNetwork ? (
            <Icon name="chevron" className="lwk-item-end" />
          ) : (
            <span className="lwk-tag lwk-tag--ok">{labels.connected}</span>
          )}
        </button>
        {wallet ? (
          <div className="lwk-item lwk-item--static">
            <WalletIcon src={wallet.icon} size={32} />
            <span className="lwk-item-name">{wallet.name}</span>
          </div>
        ) : null}
        <button
          type="button"
          className="lwk-item"
          onClick={() => {
            disconnect()
            close()
          }}
        >
          <span className="lwk-item-glyph lwk-item-glyph--sm">
            <Icon name="logout" size={16} />
          </span>
          <span className="lwk-item-name">{labels.disconnect}</span>
        </button>
      </div>
    </div>
  )
}
