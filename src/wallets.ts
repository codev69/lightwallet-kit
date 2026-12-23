import { WALLET_ICONS } from './icons/index'
import type { BuiltInWalletId, InjectedProvider, WalletEntry, WalletOption } from './types'
import { toBase64, walletId } from './utils'

const TRUST_COIN_IDS: Record<number, number> = { 1: 60, 56: 20000714, 137: 966 }

const withoutProtocol = (url: string) => url.replace(/^https?:\/\//, '')

function binanceLink(url: string, chainId: number): string {
  const path = toBase64('/pages/browser/index')
  const query = toBase64(`url=${url}&defaultChainId=${chainId}`)
  const appLink = `bnc://app.binance.com/mp/app?appId=yFK5FCqYprrXDiVFbhyRx7&startPagePath=${path}&startPageQuery=${query}`
  return `https://app.binance.com/en/download?_dp=${toBase64(appLink)}`
}

export const WALLETS: Record<BuiltInWalletId, WalletEntry> = {
  metamask: {
    id: 'metamask',
    name: 'MetaMask',
    icon: WALLET_ICONS.metamask,
    rdns: ['io.metamask', 'io.metamask.mobile', 'io.metamask.flask'],
    isInjected: (provider) => Boolean(provider.isMetaMask),
    deepLink: (url) => `https://link.metamask.io/dapp/${withoutProtocol(url)}`,
    installUrl: 'https://metamask.io/download/',
  },
  trust: {
    id: 'trust',
    name: 'Trust Wallet',
    icon: WALLET_ICONS.trust,
    rdns: ['com.trustwallet.app'],
    isInjected: (provider) => Boolean(provider.isTrust || provider.isTrustWallet),
    deepLink: (url, chainId) =>
      `https://link.trustwallet.com/open_url?coin_id=${TRUST_COIN_IDS[chainId] ?? 60}&url=${encodeURIComponent(url)}`,
    installUrl: 'https://trustwallet.com/download',
  },
  tokenpocket: {
    id: 'tokenpocket',
    name: 'TokenPocket',
    icon: WALLET_ICONS.tokenpocket,
    rdns: ['pro.tokenpocket'],
    isInjected: (provider) => Boolean(provider.isTokenPocket),
    deepLink: (url) => `tpdapp://open?params=${encodeURIComponent(JSON.stringify({ url }))}`,
    installUrl: 'https://www.tokenpocket.pro/en/download/app',
  },
  binance: {
    id: 'binance',
    name: 'Binance Wallet',
    icon: WALLET_ICONS.binance,
    rdns: ['com.binance.wallet', 'wallet.binance.com'],
    isInjected: (provider) => Boolean(provider.isBinance),
    deepLink: binanceLink,
    installUrl: 'https://www.binance.com/en/download',
  },
  okx: {
    id: 'okx',
    name: 'OKX Wallet',
    icon: WALLET_ICONS.okx,
    rdns: ['com.okex.wallet'],
    isInjected: (provider) => Boolean(provider.isOkxWallet || provider.isOKExWallet),
    deepLink: (url) =>
      `https://web3.okx.com/download?deeplink=${encodeURIComponent(`okx://wallet/dapp/url?dappUrl=${encodeURIComponent(url)}`)}`,
    installUrl: 'https://web3.okx.com/download',
  },
  coinbase: {
    id: 'coinbase',
    name: 'Coinbase Wallet',
    icon: WALLET_ICONS.coinbase,
    rdns: ['com.coinbase.wallet'],
    isInjected: (provider) => Boolean(provider.isCoinbaseWallet),
    deepLink: (url) => `https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(url)}`,
    installUrl: 'https://www.coinbase.com/wallet/downloads',
  },
}

export const DEFAULT_WALLETS: BuiltInWalletId[] = ['metamask', 'trust', 'tokenpocket', 'binance']

const BROWSER_WALLET: WalletEntry = { id: 'browser', name: 'Browser Wallet', icon: null, rdns: [] }

const builtIn = (id: string): WalletEntry | undefined => WALLETS[id as BuiltInWalletId]

function fromTemplate(template: string): WalletEntry['deepLink'] {
  return (url, chainId) =>
    template
      .replaceAll('{urlWithoutProtocol}', withoutProtocol(url))
      .replaceAll('{url}', encodeURIComponent(url))
      .replaceAll('{chainId}', String(chainId))
}

function toEntry(option: WalletOption): WalletEntry | null {
  if (typeof option === 'string') return builtIn(option) ?? null
  const id = walletId(option)
  const base = builtIn(id)
  const name = option.name ?? base?.name
  if (!id || !name) return null
  const { deepLink = base?.deepLink, isInjected = base?.isInjected, rdns = base?.rdns ?? [] } = option
  return {
    id,
    name,
    icon: option.icon ?? base?.icon ?? null,
    rdns: typeof rdns === 'string' ? [rdns] : rdns,
    provider: option.provider,
    isInjected: typeof isInjected === 'string' ? (provider) => Boolean(provider[isInjected]) : isInjected,
    deepLink: typeof deepLink === 'string' ? fromTemplate(deepLink) : deepLink,
    installUrl: option.installUrl ?? base?.installUrl,
  }
}

export function resolveWallets(options: readonly WalletOption[] = DEFAULT_WALLETS): WalletEntry[] {
  const entries = new Map<string, WalletEntry>()
  for (const option of options) {
    const entry = toEntry(option)
    if (!entry) {
      console.warn(`[lightwallet-kit] Unknown wallet ${JSON.stringify(option)}. Custom wallets need a name.`)
    } else if (!entries.has(entry.id)) {
      entries.set(entry.id, entry)
    }
  }
  return [...entries.values()]
}

export function walletByRdns(rdns: string | null | undefined, list: WalletEntry[] = []): WalletEntry | null {
  if (!rdns) return null
  return [...list, ...Object.values(WALLETS)].find((wallet) => wallet.rdns.includes(rdns)) ?? null
}

export function detectInjectedWallet(
  provider: InjectedProvider | null | undefined,
  list: WalletEntry[] = [],
): WalletEntry | null {
  if (!provider) return null
  const known = [...list, ...Object.values(WALLETS)]
  const candidates = [
    ...known.filter((wallet) => !builtIn(wallet.id)),
    ...known.filter((wallet) => builtIn(wallet.id) && wallet.id !== 'metamask'),
    ...known.filter((wallet) => wallet.id === 'metamask'),
  ]
  for (const wallet of candidates) {
    try {
      if (wallet.isInjected?.(provider)) return wallet
    } catch {
      continue
    }
  }
  return BROWSER_WALLET
}

export function orderInstalled<T extends { wallet: WalletEntry | null }>(
  items: T[],
  list: WalletEntry[],
  showOthers: boolean,
): T[] {
  const rank = ({ wallet }: T) => {
    const index = list.findIndex((entry) => entry.id === wallet?.id)
    return index === -1 ? list.length : index
  }
  return items.filter((item) => showOthers || rank(item) < list.length).sort((a, b) => rank(a) - rank(b))
}
