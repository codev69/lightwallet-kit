import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createStorage, noopStorage } from 'wagmi'
import {
  ConnectButton,
  createWalletConfig,
  LightWalletProvider,
  useWalletAccount,
  useWalletBalance,
  useWalletModal,
  useWalletNetwork,
  useWalletTheme,
} from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import './preview.css'
import { demoTransport, installDemoWallets } from './demo.js'
import { findScenario } from './scenarios.js'
import { DEFAULTS, toTheme } from './settings.js'

const params = new URLSearchParams(window.location.search)
const scenario = findScenario(params.get('scenario'))
const calls = { rpc: 0, wallet: 0 }

const post = (type, payload) => {
  if (window.parent !== window) window.parent.postMessage({ type, payload }, window.location.origin)
}

function count(kind) {
  calls[kind] += 1
  post('calls', calls)
}

function countFetches() {
  const { fetch } = window
  window.fetch = (input, init) => {
    if (typeof init?.body === 'string' && init.body.includes('"jsonrpc"')) count('rpc')
    return fetch(input, init)
  }
}

if (params.get('phone') === '1') {
  Object.defineProperty(navigator, 'userAgent', {
    configurable: true,
    get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  })
}

function initialSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(decodeURIComponent(window.location.hash.slice(1))) }
  } catch {
    return DEFAULTS
  }
}

function setupScenario() {
  const { chains, connectors, isReal, walletOptions, wallets } = scenario
  if (isReal) {
    countFetches()
    return { chains }
  }
  window.localStorage.removeItem('lightwallet-kit.welcome')
  installDemoWallets(wallets, () => count('wallet'))
  return {
    config: createWalletConfig({
      chains,
      connectors,
      wallets: walletOptions,
      storage: createStorage({ storage: noopStorage }),
      transports: Object.fromEntries(chains.map(({ id }) => [id, demoTransport(id, () => count('rpc'))])),
    }),
  }
}

function Dapp({ button }) {
  const { open } = useWalletModal()
  const { address, chain, chainId, status, wrongNetwork } = useWalletAccount()
  const { displayBalance } = useWalletBalance()
  const { isSwitching, switchNetwork } = useWalletNetwork()
  const { mode, resolvedMode, toggleMode } = useWalletTheme()

  useEffect(() => {
    if (!scenario.isReal) open(scenario.view)
  }, [open])

  useEffect(() => {
    document.documentElement.dataset.mode = resolvedMode
  }, [resolvedMode])

  const state = {
    status,
    address: address ?? '-',
    chain: chain ? `${chain.name} (${chainId})` : (chainId ?? '-'),
    wrongNetwork: String(wrongNetwork),
    balance: displayBalance ?? '-',
    theme: mode === 'auto' ? `auto (${resolvedMode})` : mode,
  }

  return (
    <main className="dapp">
      <header>
        <strong>Your dApp</strong>
        <ConnectButton size={button.size} showBalance={button.showBalance} label={button.label || undefined} />
      </header>
      <section>
        <h2>Hooks</h2>
        <dl>
          {Object.entries(state).map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="dapp-actions">
          {['', 'guide', 'scan', 'get', 'networks'].map((view) => (
            <button key={view} type="button" onClick={() => open(view || undefined)}>
              open({view ? `'${view}'` : ''})
            </button>
          ))}
          <button type="button" onClick={toggleMode}>
            toggleMode()
          </button>
          <button
            type="button"
            disabled={!address || isSwitching}
            onClick={() => switchNetwork().catch((error) => post('log', `switchNetwork(): ${error.name}`))}
          >
            switchNetwork()
          </button>
        </div>
      </section>
      <section>
        <h2>ConnectButton.Custom</h2>
        <ConnectButton.Custom>
          {({ isConnected, displayAddress, wrongNetwork: isWrong, open: openModal }) => (
            <button type="button" className="dapp-own" onClick={() => openModal()}>
              {!isConnected ? 'Sign in' : isWrong ? 'Switch network' : displayAddress}
            </button>
          )}
        </ConnectButton.Custom>
      </section>
    </main>
  )
}

const setup = setupScenario()

function Preview() {
  const [settings, setSettings] = useState(initialSettings)

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin === window.location.origin && event.data?.type === 'settings') setSettings(event.data.payload)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const onError = useCallback((message) => post('log', `onError("${message}")`), [])
  const onDisconnect = useCallback(() => post('log', 'onDisconnect()'), [])
  const onConnect = useCallback(
    ({ address, chainId, isReconnected }) =>
      post('log', `onConnect(${address.slice(0, 6)}…, chain ${chainId}, isReconnected: ${isReconnected})`),
    [],
  )

  return (
    <LightWalletProvider
      {...setup}
      theme={toTheme(settings)}
      wallets={scenario.walletOptions ?? settings.wallets}
      appName={settings.appName || undefined}
      showWelcome={settings.showWelcome}
      showQrCode={settings.showQrCode}
      showThemeToggle={settings.showThemeToggle}
      showBalance={settings.showBalance}
      showOtherWallets={settings.showOtherWallets}
      onError={onError}
      onConnect={onConnect}
      onDisconnect={onDisconnect}
    >
      <Dapp button={settings.button} />
    </LightWalletProvider>
  )
}

createRoot(document.getElementById('root')).render(<Preview />)
