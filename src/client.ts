'use client'

export { LightWalletProvider } from './provider'
export { ConnectButton, ConnectButtonCustom } from './ConnectButton'
export { QrCode } from './QrCode'
export {
  useLightWallet,
  useWalletModal,
  useWalletAccount,
  useWalletBalance,
  useWalletNetwork,
  useWalletTheme,
} from './hooks'
export {
  WALLETS,
  DEFAULT_WALLETS,
  resolveWallets,
  detectInjectedWallet,
  walletByRdns,
  orderInstalled,
} from './wallets'
export {
  detectInAppBrowser,
  detectMobile,
  externalBrowserLink,
  errorMessage,
  copyText,
  formatBalance,
  shortAddress,
  avatarStyle,
} from './utils'
export { WALLET_ICONS, CHAIN_ICONS } from './icons/index'
export { LABELS } from './labels'

export type { ConnectButtonProps, ConnectButtonCustomProps, ConnectButtonState } from './ConnectButton'
export type { WalletAccountState, WalletBalanceState, WalletNetworkState, WalletThemeState } from './hooks'
export type { LightWalletLabels } from './labels'
export type { QrCodeProps } from './QrCode'
export type { InAppBrowser } from './utils'
export type {
  BuiltInWalletId,
  ConnectInfo,
  CustomWallet,
  ExplorerInfo,
  InjectedProvider,
  LightWalletContextValue,
  LightWalletOptions,
  LightWalletProviderProps,
  LightWalletSetup,
  LightWalletTheme,
  LightWalletThemeColors,
  ThemeMode,
  WalletEntry,
  WalletModalView,
  WalletOption,
  WelcomeContent,
} from './types'
