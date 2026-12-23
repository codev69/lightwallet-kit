import { custom, getAddress, UserRejectedRequestError } from 'viem'
import { createConnector } from 'wagmi'

const ADDRESS = getAddress('0xd8da6bf26964af9d7eed9e03e53415d37aa96045')
const BALANCE = `0x${(12_345_600_000_000_000_000n).toString(16)}`

const hex = (value) => `0x${value.toString(16)}`
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const rpcError = (code, message) => Object.assign(new Error(message), { code })

export const demoIcon = (color) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${color}"/><path d="M16 22a6 6 0 0 1 6-6h22a4 4 0 0 1 4 4v4H22a2 2 0 0 0 0 4h26v14a4 4 0 0 1-4 4H22a6 6 0 0 1-6-6z" fill="#fff"/><circle cx="40" cy="35" r="3" fill="${color}"/></svg>`,
  )}`

function createProvider(options, onCall) {
  const { flags, startChainId = 137, delay = 1500, isPending, rejectsConnect, refusesFirstSwitch, isConnected } = options
  const listeners = {}
  let connected = Boolean(isConnected)
  let refused = false
  let chainId = startChainId

  const methods = {
    eth_chainId: () => hex(chainId),
    eth_accounts: () => (connected ? [ADDRESS] : []),
    eth_getBalance: () => BALANCE,
    wallet_revokePermissions: () => {
      connected = false
      return null
    },
    async eth_requestAccounts() {
      await wait(delay)
      if (isPending) throw rpcError(-32002, 'Request already pending')
      if (rejectsConnect) throw rpcError(4001, 'User rejected the request')
      connected = true
      return [ADDRESS]
    },
    async wallet_switchEthereumChain([target]) {
      await wait(delay)
      if (refusesFirstSwitch && !refused) {
        refused = true
        throw rpcError(4001, 'User rejected the network change')
      }
      chainId = Number(target.chainId)
      listeners.chainChanged?.forEach((listener) => listener(hex(chainId)))
      return null
    },
  }

  return {
    ...flags,
    on: (event, listener) => (listeners[event] ??= new Set()).add(listener),
    removeListener: (event, listener) => listeners[event]?.delete(listener),
    async request({ method, params }) {
      onCall(method)
      if (!methods[method]) throw rpcError(-32601, `${method} is not supported`)
      return methods[method](params)
    },
  }
}

function hideRealWallets(isDemo) {
  window.addEventListener('eip6963:announceProvider', (event) => {
    if (!isDemo(event.detail.provider)) event.stopImmediatePropagation()
  })
  try {
    Object.defineProperty(window, 'ethereum', { configurable: true, writable: true, value: undefined })
  } catch {
    window.ethereum = undefined
  }
}

export function installDemoWallets(wallets, onCall) {
  const providers = new Set()
  hideRealWallets((provider) => providers.has(provider))
  for (const { id = 'demo.wallet', name = 'Demo Wallet', color = '#4c82fb', path, ...options } of wallets) {
    const provider = createProvider(options, onCall)
    providers.add(provider)
    if (path) {
      const [root, key] = path.split('.')
      if (key) window[root] = { ...window[root], [key]: provider }
      else window[root] = provider
      continue
    }
    const detail = { info: { uuid: crypto.randomUUID(), rdns: id, name, icon: demoIcon(color) }, provider }
    const announce = () => window.dispatchEvent(new CustomEvent('eip6963:announceProvider', { detail }))
    window.addEventListener('eip6963:requestProvider', announce)
  }
}

export const demoTransport = (chainId, onCall) =>
  custom({
    async request({ method }) {
      onCall(method)
      if (method === 'eth_chainId') return hex(chainId)
      if (method === 'eth_getBalance') return BALANCE
      if (method === 'eth_blockNumber') return '0x1'
      throw rpcError(-32601, `${method} is not available in the playground`)
    },
  })

export const pairingConnector = () =>
  createConnector((config) => {
    let connected = false
    return {
      id: 'pairing-demo',
      name: 'Pairing Demo',
      type: 'pairing',
      icon: demoIcon('#0ea5a4'),
      async connect() {
        await wait(400)
        config.emitter.emit('message', { type: 'display_uri', data: `demo:${'a1b2c3d4'.repeat(12)}@2` })
        await wait(6000)
        connected = true
        return { accounts: [ADDRESS], chainId: config.chains[0].id }
      },
      disconnect: async () => {
        connected = false
      },
      getAccounts: async () => (connected ? [ADDRESS] : []),
      getChainId: async () => config.chains[0].id,
      getProvider: async () => ({ request: async ({ method }) => (method === 'eth_getBalance' ? BALANCE : hex(config.chains[0].id)) }),
      isAuthorized: async () => false,
      switchChain: async () => {
        throw new UserRejectedRequestError(new Error('Not available in the playground'))
      },
      onAccountsChanged: () => undefined,
      onChainChanged: () => undefined,
      onDisconnect: () => undefined,
    }
  })
