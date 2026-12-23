'use client'

import type { CSSProperties, ReactNode } from 'react'
import type { WalletBalanceState } from './balance'
import { useLightWallet, useWalletAccount, useWalletBalance, type WalletAccountState } from './hooks'
import { Icon } from './icons/Icon'
import { ChainIcon } from './modal/parts'
import type { LightWalletContextValue } from './types'
import { avatarStyle, shortAddress } from './utils'

export interface ConnectButtonState
  extends WalletAccountState,
    Pick<LightWalletContextValue, 'chains' | 'defaultChainId' | 'isOpen' | 'open' | 'close'> {
  /** Such as `0x1234…abcd`. */
  displayAddress: string
  isConnecting: boolean
  /** Filled when `showBalance` is on. */
  balance: WalletBalanceState
  /** Such as `12.3456 POL`. */
  displayBalance: string | null
}

function useConnectButton(showBalance: boolean): ConnectButtonState {
  const { chains, close, defaultChainId, isOpen, open } = useLightWallet()
  const account = useWalletAccount()
  const balance = useWalletBalance({ enabled: showBalance })
  return {
    ...account,
    chains,
    defaultChainId,
    isOpen,
    open,
    close,
    displayAddress: shortAddress(account.isConnected ? account.address : undefined),
    isConnecting: account.status === 'connecting' || account.status === 'reconnecting',
    balance,
    displayBalance: showBalance && account.isConnected ? balance.displayBalance : null,
  }
}

export interface ConnectButtonCustomProps {
  /** Reads the native balance for the render function. Default false. */
  showBalance?: boolean
  children: (state: ConnectButtonState) => ReactNode
}

export function ConnectButtonCustom({ children, showBalance = false }: ConnectButtonCustomProps) {
  return <>{children(useConnectButton(showBalance))}</>
}

export interface ConnectButtonProps {
  size?: 'sm' | 'md' | 'lg'
  /** Native balance inside the button. Default false. */
  showBalance?: boolean
  label?: ReactNode
  wrongNetworkLabel?: ReactNode
  className?: string
  style?: CSSProperties
}

function ConnectButtonBase({
  size = 'md',
  showBalance = false,
  label,
  wrongNetworkLabel,
  className,
  style,
}: ConnectButtonProps) {
  const { chainIcons, labels, themeMode, themeStyle } = useLightWallet()
  const { address, chain, displayAddress, displayBalance, isConnected, open, wrongNetwork } =
    useConnectButton(showBalance)

  const classes = ['lwk-theme', 'lwk-btn', `lwk-btn--${size}`]
  if (isConnected) classes.push(wrongNetwork ? 'lwk-btn--wrong' : 'lwk-btn--connected')
  if (className) classes.push(className)

  return (
    <button
      type="button"
      className={classes.join(' ')}
      data-lwk-mode={themeMode}
      style={style ? { ...themeStyle, ...style } : themeStyle}
      onClick={() => open()}
      aria-haspopup="dialog"
      title={isConnected ? address : undefined}
    >
      {!isConnected ? (
        <span>{label ?? labels.connectWallet}</span>
      ) : wrongNetwork ? (
        <>
          <Icon name="alert" size={16} />
          <span>{wrongNetworkLabel ?? labels.wrongNetwork}</span>
        </>
      ) : (
        <>
          {displayBalance ? (
            <span className="lwk-btn-balance" translate="no">
              <ChainIcon src={chain && chainIcons[chain.id]} name={chain?.name} size={20} />
              <span>{displayBalance}</span>
            </span>
          ) : null}
          <span className="lwk-btn-account" translate="no">
            <span className="lwk-btn-avatar" style={avatarStyle(address ?? '')} aria-hidden="true" />
            {displayAddress}
          </span>
        </>
      )}
    </button>
  )
}

export const ConnectButton = Object.assign(ConnectButtonBase, { Custom: ConnectButtonCustom })
