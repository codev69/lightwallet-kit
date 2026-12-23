'use client'

import { QueryClient, QueryClientContext, QueryClientProvider } from '@tanstack/react-query'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  cookieToInitialState,
  useAccount,
  useAccountEffect,
  useConfig,
  WagmiContext,
  WagmiProvider,
  type Config,
  type State,
} from 'wagmi'
import { LightWalletContext } from './context'
import { CHAIN_ICONS } from './icons/index'
import { LABELS } from './labels'
import { WalletModal } from './modal/WalletModal'
import { configuredWallets, cookieSession, setupConfig } from './setup'
import { mergeTheme, resolveTheme } from './theme'
import type {
  ExplorerInfo,
  LightWalletContextValue,
  LightWalletProviderProps,
  LightWalletSetup,
  LightWalletTheme,
  WalletModalView,
} from './types'
import { detectMobile, withoutConnectParam } from './utils'
import { resolveWallets } from './wallets'

const VIEWS: readonly WalletModalView[] = ['connect', 'account', 'networks', 'get', 'guide', 'scan']
const CLOSE_DURATION = 200
const OPEN_FROM_LINK_DELAY = 400

const OptionsContext = /* @__PURE__ */ createContext<Omit<LightWalletProviderProps, keyof LightWalletSetup>>({})

const neverChanges = () => () => undefined

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { refetchOnReconnect: false, refetchOnWindowFocus: false, retry: 1, staleTime: 30_000 },
    },
  })

function restoreSession(config: Config, session: string | null | undefined): State | undefined {
  if (!session) return undefined
  try {
    return cookieToInitialState(config, `${config.storage?.key}.store=${session}`)
  } catch {
    return undefined
  }
}

export function LightWalletProvider(props: LightWalletProviderProps) {
  const { chains, rpcUrls, transports, connectors, config, queryClient, session, ...options } = props
  const usesCookie = 'session' in props
  const parentConfig = useContext(WagmiContext)
  const parentClient = useContext(QueryClientContext)
  const isHydrating = useSyncExternalStore(
    neverChanges,
    () => false,
    () => true,
  )

  const [ownConfig] = useState(() => {
    if (config || !chains) return undefined
    return setupConfig(
      { chains, connectors, rpcUrls, ssr: isHydrating || usesCookie, transports, wallets: options.wallets },
      usesCookie ? cookieSession() : undefined,
    )
  })
  const [ownClient] = useState(() => (queryClient || parentClient ? undefined : createQueryClient()))

  const activeConfig: Config | undefined = config ?? ownConfig ?? parentConfig
  const activeClient = queryClient ?? parentClient ?? ownClient
  if (!activeConfig || !activeClient) {
    throw new Error('lightwallet-kit: pass `chains` to <LightWalletProvider>, or render it inside your <WagmiProvider>.')
  }

  const app = useMemo(() => {
    let tree = <LightWalletRoot />
    if (activeClient !== parentClient) tree = <QueryClientProvider client={activeClient}>{tree}</QueryClientProvider>
    if (activeConfig === parentConfig) return tree
    return (
      <WagmiProvider config={activeConfig} initialState={restoreSession(activeConfig, session)}>
        {tree}
      </WagmiProvider>
    )
  }, [activeConfig, activeClient, parentConfig, parentClient])

  return <OptionsContext.Provider value={options}>{app}</OptionsContext.Provider>
}

interface ModalState {
  phase: 'closed' | 'open' | 'closing'
  view: WalletModalView | null
  request: number
}

function useModalState() {
  const [modal, setModal] = useState<ModalState>({ phase: 'closed', view: null, request: 0 })

  const open = useCallback<LightWalletContextValue['open']>((view) => {
    const requested = view && VIEWS.includes(view) ? view : null
    setModal((current) =>
      current.phase === 'open' && !requested
        ? current
        : { phase: 'open', view: requested, request: current.request + 1 },
    )
  }, [])

  const close = useCallback(
    () => setModal((current) => (current.phase === 'open' ? { ...current, phase: 'closing' } : current)),
    [],
  )

  useEffect(() => {
    if (modal.phase !== 'closing') return
    const timer = setTimeout(() => setModal((current) => ({ ...current, phase: 'closed' })), CLOSE_DURATION)
    return () => clearTimeout(timer)
  }, [modal.phase])

  return { modal, open, close }
}

function useOpenFromLink(open: LightWalletContextValue['open']) {
  const { status } = useAccount()
  const [requested, setRequested] = useState(false)

  useEffect(() => {
    const { href } = window.location
    const cleaned = withoutConnectParam(href)
    if (cleaned === href) return
    window.history.replaceState(window.history.state, '', cleaned)
    if (detectMobile()) setRequested(true)
  }, [])

  useEffect(() => {
    if (!requested || status !== 'disconnected') return
    const timer = setTimeout(() => {
      setRequested(false)
      open()
    }, OPEN_FROM_LINK_DELAY)
    return () => clearTimeout(timer)
  }, [requested, status, open])
}

function useStable<T>(value: T): T {
  const key = JSON.stringify(value)
  return useMemo(() => value, [key])
}

const isExplorer = (value: unknown): value is ExplorerInfo =>
  Boolean(value && typeof value === 'object' && 'url' in value && 'name' in value)

function LightWalletRoot() {
  const {
    children,
    defaultChainId: requestedChainId,
    appName,
    appLogo,
    showWelcome = true,
    showQrCode = true,
    showBalance = true,
    showOtherWallets = true,
    showThemeToggle = false,
    onConnect,
    onDisconnect,
    onError,
    ...options
  } = useContext(OptionsContext)
  const config = useConfig()
  const { modal, open, close } = useModalState()
  useOpenFromLink(open)

  const callbacks = useRef({ onConnect, onDisconnect, onError })
  callbacks.current = { onConnect, onDisconnect, onError }
  const report = useCallback((message: string, error: unknown) => callbacks.current.onError?.(message, error), [])
  useAccountEffect({
    onConnect: ({ address, chainId, connector, isReconnected }) =>
      callbacks.current.onConnect?.({ address, chainId, connector, isReconnected }),
    onDisconnect: () => callbacks.current.onDisconnect?.(),
  })

  const chains = config.chains
  const defaultChainId = requestedChainId ?? chains[0].id
  const defaultChain = chains.find((chain) => chain.id === defaultChainId)

  const walletOptions = useStable(options.wallets ?? configuredWallets(config))
  const wallets = useMemo(() => resolveWallets(walletOptions), [walletOptions])

  useEffect(() => {
    if (!defaultChain) console.warn(`[lightwallet-kit] defaultChainId ${defaultChainId} is not one of your chains.`)
    for (const { id, name, provider } of wallets) {
      if (provider && !config.connectors.some((connector) => connector.id === id)) {
        console.warn(`[lightwallet-kit] Pass ${name} to createWalletConfig({ wallets }) to connect through window.${provider}.`)
      }
    }
  }, [config, defaultChain, defaultChainId, wallets])

  const theme = useStable(options.theme)
  const [override, setOverride] = useState<{ base: typeof theme; theme: LightWalletTheme }>()
  const runtimeTheme = override && override.base === theme ? override.theme : undefined
  const resolvedTheme = useMemo(() => resolveTheme(mergeTheme(theme, runtimeTheme)), [theme, runtimeTheme])
  const setTheme = useCallback<LightWalletContextValue['setTheme']>(
    (next) =>
      setOverride((current) => ({
        base: theme,
        theme: mergeTheme(current && current.base === theme ? current.theme : undefined, next),
      })),
    [theme],
  )

  const chainImages = useStable(options.chainImages)
  const customLabels = useStable(options.labels)
  const explorer = useStable(options.explorer)
  const welcome = useStable(options.welcome)
  const isOpen = modal.phase === 'open'

  const value = useMemo<LightWalletContextValue>(
    () => ({
      isOpen,
      view: modal.view,
      open,
      close,
      report,
      chains,
      defaultChainId,
      defaultChain,
      wallets,
      showOtherWallets,
      appName,
      appLogo,
      showWelcome,
      welcome,
      showQrCode,
      showBalance,
      showThemeToggle,
      labels: { ...LABELS, ...customLabels },
      explorerFor: (id) =>
        isExplorer(explorer)
          ? explorer
          : (explorer?.[id] ?? chains.find((chain) => chain.id === id)?.blockExplorers?.default ?? null),
      chainIcons: { ...CHAIN_ICONS, ...chainImages },
      themeMode: resolvedTheme.mode,
      themeStyle: resolvedTheme.style,
      setTheme,
    }),
    [
      isOpen,
      modal.view,
      open,
      close,
      report,
      chains,
      defaultChainId,
      defaultChain,
      wallets,
      showOtherWallets,
      appName,
      appLogo,
      showWelcome,
      welcome,
      showQrCode,
      showBalance,
      showThemeToggle,
      customLabels,
      explorer,
      chainImages,
      resolvedTheme,
      setTheme,
    ],
  )

  return (
    <LightWalletContext.Provider value={value}>
      {children}
      {modal.phase === 'closed' ? null : <WalletModal key={modal.request} isClosing={modal.phase === 'closing'} />}
    </LightWalletContext.Provider>
  )
}
