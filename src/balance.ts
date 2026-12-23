'use client'

import { useQuery } from '@tanstack/react-query'
import { formatUnits, type Address } from 'viem'
import { useAccount, useConfig, type Config, type Connector } from 'wagmi'
import { getBalance } from 'wagmi/actions'
import { useLightWallet } from './context'
import { formatBalance } from './utils'

const FRESH_FOR = 60_000
const WALLET_TIMEOUT = 5_000

interface Eip1193Provider {
  request: (request: { method: string; params?: unknown[] }) => Promise<unknown>
}

async function readFromWallet(connector: Connector, address: Address, chainId: number): Promise<string | null> {
  const provider = (await connector.getProvider({ chainId })) as Eip1193Provider
  if (Number(await provider.request({ method: 'eth_chainId' })) !== chainId) return null
  const balance = await provider.request({ method: 'eth_getBalance', params: [address, 'latest'] })
  return typeof balance === 'string' ? BigInt(balance).toString() : null
}

async function readBalance(config: Config, connector: Connector, address: Address, chainId: number) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(resolve, WALLET_TIMEOUT, null)
  })
  const fromWallet = await Promise.race([
    readFromWallet(connector, address, chainId).catch(() => null),
    timeout,
  ])
  clearTimeout(timer)
  return fromWallet ?? (await getBalance(config, { address, chainId })).value.toString()
}

export interface WalletBalanceState {
  /** Balance in the smallest unit. */
  value: bigint | undefined
  formatted: string | undefined
  symbol: string | undefined
  decimals: number | undefined
  /** Ready to show, such as `12.3456 POL`. */
  displayBalance: string | null
  isLoading: boolean
  isError: boolean
  isRefreshing: boolean
  /** Reads the balance again, for example after a transaction. */
  refresh: () => Promise<unknown>
}

/** Native balance of the connected wallet. Read through the wallet first, then your RPC. Never polls. */
export function useWalletBalance({ enabled = true }: { enabled?: boolean } = {}): WalletBalanceState {
  const config = useConfig()
  const { chains } = useLightWallet()
  const { address, chainId, connector, status } = useAccount()
  const chain = chains.find((item) => item.id === chainId)
  const query = useQuery({
    queryKey: ['lightwallet-kit', 'balance', address, chain?.id],
    queryFn: () => readBalance(config, connector!, address!, chain!.id),
    enabled: enabled && status === 'connected' && Boolean(address && chain && connector),
    staleTime: FRESH_FOR,
    gcTime: FRESH_FOR * 10,
    refetchInterval: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: 1,
  })

  const currency = chain?.nativeCurrency
  const value = query.data === undefined ? undefined : BigInt(query.data)
  const formatted = value === undefined || !currency ? undefined : formatUnits(value, currency.decimals)
  return {
    value,
    formatted,
    symbol: currency?.symbol,
    decimals: currency?.decimals,
    displayBalance: formatted === undefined || !currency ? null : formatBalance({ formatted, symbol: currency.symbol }),
    isLoading: query.isLoading,
    isError: query.isError,
    isRefreshing: query.isFetching,
    refresh: () => query.refetch(),
  }
}
