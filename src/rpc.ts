import { fallback, http, type Transport } from 'viem'

export const PUBLIC_RPC_URLS: Record<number, readonly string[]> = {
  1: ['https://ethereum-rpc.publicnode.com', 'https://eth.drpc.org'],
  10: ['https://optimism-rpc.publicnode.com', 'https://mainnet.optimism.io'],
  56: ['https://bsc-rpc.publicnode.com', 'https://bsc-dataseed.binance.org'],
  97: ['https://data-seed-prebsc-1-s1.bnbchain.org:8545', 'https://bsc-testnet.drpc.org'],
  137: ['https://polygon.drpc.org', 'https://1rpc.io/matic'],
  8453: ['https://base-rpc.publicnode.com', 'https://mainnet.base.org'],
  42161: ['https://arbitrum-one-rpc.publicnode.com', 'https://arb1.arbitrum.io/rpc'],
  43114: ['https://avalanche-c-chain-rpc.publicnode.com', 'https://api.avax.network/ext/bc/C/rpc'],
  80002: ['https://polygon-amoy-bor-rpc.publicnode.com', 'https://polygon-amoy.drpc.org'],
  11155111: ['https://ethereum-sepolia-rpc.publicnode.com', 'https://sepolia.drpc.org'],
}

export const POLLING_INTERVAL = 5_000

const RETRY = { retryCount: 1, retryDelay: 1_000 }

export function rpcTransport(chainId: number, urls?: string | readonly string[]): Transport {
  const list = typeof urls === 'string' ? [urls] : urls?.length ? urls : (PUBLIC_RPC_URLS[chainId] ?? [])
  if (list.length < 2) return http(list[0], RETRY)
  return fallback(
    list.map((url) => http(url)),
    RETRY,
  )
}

export function switchRequest(chainId: number) {
  const rpcUrls = PUBLIC_RPC_URLS[chainId]
  return rpcUrls ? { chainId, addEthereumChainParameter: { rpcUrls } } : { chainId }
}
