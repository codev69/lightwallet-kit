'use client'

import { useEffect, useMemo, useReducer, useState } from 'react'
import { useConfig, useConnectors, type Connector } from 'wagmi'
import { useLightWallet } from '../context'
import type { InjectedProvider, WalletEntry } from '../types'
import { readPath } from '../utils'
import { detectInjectedWallet, orderInstalled, walletByRdns } from '../wallets'

export interface WalletChoice {
  key: string
  connector: Connector
  wallet: WalletEntry | null
  name: string
  icon: string | null
}

export const isInjected = (connector: Connector) => connector.type === 'injected'

const windowProvider = () => (window as unknown as { ethereum?: InjectedProvider }).ethereum

function findEntry(connector: Connector, wallets: WalletEntry[]): WalletEntry | null {
  if (connector.id === 'injected') return detectInjectedWallet(windowProvider(), wallets)
  const { rdns } = connector as Connector & { rdns?: string | readonly string[] }
  const names = typeof rdns === 'string' ? [rdns] : (rdns ?? [connector.id])
  return (
    wallets.find((wallet) => wallet.id === connector.id) ??
    names.map((name) => walletByRdns(name, wallets)).find(Boolean) ??
    null
  )
}

export function toChoice(connector: Connector, wallets: WalletEntry[]): WalletChoice {
  const wallet = findEntry(connector, wallets)
  const isOwnEntry = connector.id === 'injected' || connector.id === wallet?.id
  return {
    key: connector.uid,
    connector,
    wallet,
    name: (isOwnEntry && wallet?.name) || connector.name,
    icon: wallet?.icon ?? connector.icon ?? null,
  }
}

function useMissing(connectors: readonly Connector[]): ReadonlySet<string> {
  const [missing, setMissing] = useState<ReadonlySet<string>>(new Set())
  useEffect(() => {
    let isCurrent = true
    const candidates = connectors.filter((connector) => isInjected(connector) && connector.id !== 'injected')
    const checks = candidates.map(async (connector) => {
      const provider = await connector.getProvider().catch(() => undefined)
      return provider ? [] : [connector.uid]
    })
    void Promise.all(checks).then((uids) => {
      if (isCurrent) setMissing(new Set(uids.flat()))
    })
    return () => {
      isCurrent = false
    }
  }, [connectors])
  return missing
}

export function useWalletChoices(): { installed: WalletChoice[]; others: WalletChoice[] } {
  const { showOtherWallets, wallets } = useLightWallet()
  const connectors = useConnectors()
  const missing = useMissing(connectors)
  const [detected, detectAgain] = useReducer((count: number) => count + 1, 0)

  useEffect(() => {
    window.addEventListener('ethereum#initialized', detectAgain)
    return () => window.removeEventListener('ethereum#initialized', detectAgain)
  }, [])

  return useMemo(() => {
    const pathOf = (choice: WalletChoice) => wallets.find((wallet) => wallet.id === choice.connector.id)?.provider
    const choices = connectors.map((connector) => toChoice(connector, wallets))
    const others = choices.filter(({ connector }) => !isInjected(connector))
    const available = choices.filter((choice) => {
      const path = pathOf(choice)
      if (!isInjected(choice.connector) || choice.connector.id === 'injected') return false
      return !missing.has(choice.key) && (!path || Boolean(readPath(window, path)))
    })
    const distinct = available.filter(
      (choice) =>
        !pathOf(choice) || !available.some((other) => other !== choice && other.wallet?.id === choice.wallet?.id),
    )
    const installed = orderInstalled(distinct, wallets, showOtherWallets)
    const fallback = choices.find(({ connector }) => connector.id === 'injected')
    if (installed.length === 0 && fallback?.wallet) installed.push(fallback)
    return { installed, others }
  }, [connectors, detected, missing, showOtherWallets, wallets])
}

export function useRecentConnectorId(): string | null {
  const config = useConfig()
  const [recentId, setRecentId] = useState<string | null>(null)
  useEffect(() => {
    let isCurrent = true
    Promise.resolve(config.storage?.getItem('recentConnectorId')).then(
      (id) => {
        if (isCurrent && id) setRecentId(id)
      },
      () => undefined,
    )
    return () => {
      isCurrent = false
    }
  }, [config])
  return recentId
}
