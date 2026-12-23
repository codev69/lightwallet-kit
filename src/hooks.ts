'use client'

import { useSyncExternalStore } from 'react'
import type { Address, Chain } from 'viem'
import { useAccount, useSwitchChain, type Connector } from 'wagmi'
import { useLightWallet } from './context'
import { switchRequest } from './rpc'
import type { LightWalletContextValue, ThemeMode } from './types'

export { useWalletBalance, type WalletBalanceState } from './balance'
export { useLightWallet }

/** Opens and closes the modal: `open()`, or a view such as `open('networks')`. */
export function useWalletModal(): Pick<LightWalletContextValue, 'isOpen' | 'open' | 'close'> {
  const { isOpen, open, close } = useLightWallet()
  return { isOpen, open, close }
}

export interface WalletAccountState {
  address: Address | undefined
  isConnected: boolean
  status: 'connected' | 'connecting' | 'reconnecting' | 'disconnected'
  connector: Connector | undefined
  chainId: number | undefined
  /** The wallet's chain, when your dApp supports it. */
  chain: Chain | undefined
  /** Connected, but on a chain your dApp does not support. */
  wrongNetwork: boolean
}

export function useWalletAccount(): WalletAccountState {
  const { chains } = useLightWallet()
  const { address, chainId, connector, isConnected, status } = useAccount()
  const chain = chains.find((item) => item.id === chainId)
  return {
    address,
    isConnected,
    status,
    connector,
    chainId,
    chain,
    wrongNetwork: Boolean(isConnected && chainId != null && !chain),
  }
}

export interface WalletNetworkState {
  chainId: number | undefined
  chain: Chain | undefined
  /** The chains your dApp supports. */
  chains: readonly Chain[]
  defaultChainId: number
  wrongNetwork: boolean
  isSwitching: boolean
  /** Asks the wallet to change network. Without an argument it goes to `defaultChainId`. */
  switchNetwork: (chainId?: number) => Promise<unknown>
}

export function useWalletNetwork(): WalletNetworkState {
  const { chains, defaultChainId } = useLightWallet()
  const { chain, chainId, wrongNetwork } = useWalletAccount()
  const { switchChainAsync, isPending } = useSwitchChain()
  return {
    chainId,
    chain,
    chains,
    defaultChainId,
    wrongNetwork,
    isSwitching: isPending,
    switchNetwork: (target = defaultChainId) => switchChainAsync(switchRequest(target)),
  }
}

const LIGHT_QUERY = '(prefers-color-scheme: light)'

function subscribeToScheme(onChange: () => void) {
  const query = window.matchMedia(LIGHT_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const systemPrefersLight = () => window.matchMedia(LIGHT_QUERY).matches

export interface WalletThemeState {
  /** The configured mode, including `auto`. */
  mode: ThemeMode
  /** What is on screen: `auto` resolved to dark or light. */
  resolvedMode: 'dark' | 'light'
  setMode: (mode: ThemeMode) => void
  toggleMode: () => void
  /** Changes any theme value until the `theme` prop changes. */
  setTheme: LightWalletContextValue['setTheme']
}

export function useWalletTheme(): WalletThemeState {
  const { themeMode, setTheme } = useLightWallet()
  const systemLight = useSyncExternalStore(subscribeToScheme, systemPrefersLight, () => false)
  const resolvedMode = themeMode === 'auto' ? (systemLight ? 'light' : 'dark') : themeMode
  return {
    mode: themeMode,
    resolvedMode,
    setMode: (mode) => setTheme({ mode }),
    toggleMode: () => setTheme({ mode: resolvedMode === 'dark' ? 'light' : 'dark' }),
    setTheme,
  }
}
