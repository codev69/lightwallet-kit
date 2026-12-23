import type { Chain, Transport } from 'viem'
import {
  cookieStorage,
  createConfig,
  createStorage,
  injected,
  type Config,
  type CreateConfigParameters,
  type CreateConnectorFn,
  type Storage,
} from 'wagmi'
import { POLLING_INTERVAL, rpcTransport } from './rpc'
import type { WalletOption } from './types'
import { readPath, walletId } from './utils'

export type Chains = readonly [Chain, ...Chain[]]

export type CreateWalletConfigOptions<chains extends Chains> = Omit<
  CreateConfigParameters<chains>,
  'chains' | 'client' | 'connectors' | 'multiInjectedProviderDiscovery' | 'ssr' | 'storage' | 'transports'
> & {
  /** EVM chains your dApp supports. The first one is the default. */
  chains: chains
  /** RPC URL per chain id, or several that are tried in order. Defaults to tested public endpoints. */
  rpcUrls?: Partial<Record<chains[number]['id'], string | readonly string[]>>
  /** Your own viem transport per chain id. Wins over `rpcUrls`. */
  transports?: Partial<Record<chains[number]['id'], Transport>>
  /** Wallets to offer, in order: built-in ids or your own wallets. */
  wallets?: readonly WalletOption[]
  /** Extra wagmi connectors. */
  connectors?: readonly CreateConnectorFn[]
  /** True when a server renders the page. Keeps the session in a cookie unless you pass `storage`. */
  ssr?: boolean
  /** Where the session is kept. Default: `localStorage`, or a cookie with `ssr`. */
  storage?: Storage | null
}

const WALLETS_KEY = Symbol.for('lightwallet-kit.wallets')

export const configuredWallets = (config: Config): readonly WalletOption[] | undefined =>
  (config as Config & { [WALLETS_KEY]?: readonly WalletOption[] })[WALLETS_KEY]

export const SESSION_COOKIE = 'wagmi.store'

export const cookieSession = (): Storage => createStorage({ storage: cookieStorage })

function windowConnectors(wallets: readonly WalletOption[] = []): CreateConnectorFn[] {
  return wallets.flatMap((wallet) => {
    if (typeof wallet === 'string' || !wallet.provider) return []
    const path = wallet.provider
    const id = walletId(wallet)
    const target = { id, name: wallet.name ?? id, icon: wallet.icon, provider: (source: unknown) => readPath(source, path) }
    return injected({ shimDisconnect: true, target: target as never })
  })
}

export function setupConfig<const chains extends Chains>(
  options: CreateWalletConfigOptions<chains>,
  defaultStorage?: Storage,
): Config<chains> {
  const { chains, connectors = [], rpcUrls, ssr = false, storage = defaultStorage, transports, wallets, ...rest } = options
  if (!Array.isArray(chains) || chains.length === 0) {
    throw new Error('lightwallet-kit: `chains` needs at least one chain.')
  }

  const urls = (rpcUrls ?? {}) as Record<number, string | readonly string[] | undefined>
  const custom = (transports ?? {}) as Record<number, Transport | undefined>
  const config = createConfig({
    pollingInterval: POLLING_INTERVAL,
    ...rest,
    chains,
    connectors: [injected({ shimDisconnect: true }), ...windowConnectors(wallets), ...connectors],
    multiInjectedProviderDiscovery: true,
    ssr,
    transports: Object.fromEntries(chains.map(({ id }: Chain) => [id, custom[id] ?? rpcTransport(id, urls[id])])),
    ...(storage === undefined ? {} : { storage }),
  } as unknown as CreateConfigParameters<chains>) as Config<chains>
  return Object.defineProperty(config, WALLETS_KEY, { value: wallets })
}
