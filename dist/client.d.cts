import * as react from 'react';
import { ReactNode, CSSProperties } from 'react';
import { e as LightWalletProviderProps, b as LightWalletContextValue, T as ThemeMode, B as BuiltInWalletId, W as WalletEntry, I as InjectedProvider, j as WalletOption, c as LightWalletLabels } from './types-DhKpNn2w.cjs';
export { C as ConnectInfo, a as CustomWallet, E as ExplorerInfo, L as LABELS, d as LightWalletOptions, f as LightWalletSetup, g as LightWalletTheme, h as LightWalletThemeColors, i as WalletModalView, k as WelcomeContent } from './types-DhKpNn2w.cjs';
import { Address, Chain } from 'viem';
import { Connector } from 'wagmi';
import '@tanstack/react-query';

declare function LightWalletProvider(props: LightWalletProviderProps): react.JSX.Element;

interface WalletBalanceState {
    /** Balance in the smallest unit. */
    value: bigint | undefined;
    formatted: string | undefined;
    symbol: string | undefined;
    decimals: number | undefined;
    /** Ready to show, such as `12.3456 POL`. */
    displayBalance: string | null;
    isLoading: boolean;
    isError: boolean;
    isRefreshing: boolean;
    /** Reads the balance again, for example after a transaction. */
    refresh: () => Promise<unknown>;
}
/** Native balance of the connected wallet. Read through the wallet first, then your RPC. Never polls. */
declare function useWalletBalance({ enabled }?: {
    enabled?: boolean;
}): WalletBalanceState;

declare function useLightWallet(): LightWalletContextValue;

/** Opens and closes the modal: `open()`, or a view such as `open('networks')`. */
declare function useWalletModal(): Pick<LightWalletContextValue, 'isOpen' | 'open' | 'close'>;
interface WalletAccountState {
    address: Address | undefined;
    isConnected: boolean;
    status: 'connected' | 'connecting' | 'reconnecting' | 'disconnected';
    connector: Connector | undefined;
    chainId: number | undefined;
    /** The wallet's chain, when your dApp supports it. */
    chain: Chain | undefined;
    /** Connected, but on a chain your dApp does not support. */
    wrongNetwork: boolean;
}
declare function useWalletAccount(): WalletAccountState;
interface WalletNetworkState {
    chainId: number | undefined;
    chain: Chain | undefined;
    /** The chains your dApp supports. */
    chains: readonly Chain[];
    defaultChainId: number;
    wrongNetwork: boolean;
    isSwitching: boolean;
    /** Asks the wallet to change network. Without an argument it goes to `defaultChainId`. */
    switchNetwork: (chainId?: number) => Promise<unknown>;
}
declare function useWalletNetwork(): WalletNetworkState;
interface WalletThemeState {
    /** The configured mode, including `auto`. */
    mode: ThemeMode;
    /** What is on screen: `auto` resolved to dark or light. */
    resolvedMode: 'dark' | 'light';
    setMode: (mode: ThemeMode) => void;
    toggleMode: () => void;
    /** Changes any theme value until the `theme` prop changes. */
    setTheme: LightWalletContextValue['setTheme'];
}
declare function useWalletTheme(): WalletThemeState;

interface ConnectButtonState extends WalletAccountState, Pick<LightWalletContextValue, 'chains' | 'defaultChainId' | 'isOpen' | 'open' | 'close'> {
    /** Such as `0x1234…abcd`. */
    displayAddress: string;
    isConnecting: boolean;
    /** Filled when `showBalance` is on. */
    balance: WalletBalanceState;
    /** Such as `12.3456 POL`. */
    displayBalance: string | null;
}
interface ConnectButtonCustomProps {
    /** Reads the native balance for the render function. Default false. */
    showBalance?: boolean;
    children: (state: ConnectButtonState) => ReactNode;
}
declare function ConnectButtonCustom({ children, showBalance }: ConnectButtonCustomProps): react.JSX.Element;
interface ConnectButtonProps {
    size?: 'sm' | 'md' | 'lg';
    /** Native balance inside the button. Default false. */
    showBalance?: boolean;
    label?: ReactNode;
    wrongNetworkLabel?: ReactNode;
    className?: string;
    style?: CSSProperties;
}
declare function ConnectButtonBase({ size, showBalance, label, wrongNetworkLabel, className, style, }: ConnectButtonProps): react.JSX.Element;
declare const ConnectButton: typeof ConnectButtonBase & {
    Custom: typeof ConnectButtonCustom;
};

interface QrCodeProps {
    value: string;
    label?: string;
}
declare function QrCode({ value, label }: QrCodeProps): react.JSX.Element | null;

declare const WALLETS: Record<BuiltInWalletId, WalletEntry>;
declare const DEFAULT_WALLETS: BuiltInWalletId[];
declare function resolveWallets(options?: readonly WalletOption[]): WalletEntry[];
declare function walletByRdns(rdns: string | null | undefined, list?: WalletEntry[]): WalletEntry | null;
declare function detectInjectedWallet(provider: InjectedProvider | null | undefined, list?: WalletEntry[]): WalletEntry | null;
declare function orderInstalled<T extends {
    wallet: WalletEntry | null;
}>(items: T[], list: WalletEntry[], showOthers: boolean): T[];

declare function detectMobile(): boolean;
type InAppBrowser = 'known' | 'unknown';
/** Whether the page is open inside another app. Those browsers do not pass wallet links on to the wallet app. */
declare function detectInAppBrowser(ua?: string): InAppBrowser | null;
/** Link that opens `url` in the phone's own browser from inside another app, or null when that app allows none. */
declare function externalBrowserLink(url: string, ua?: string): string | null;
declare function errorMessage(error: unknown, labels?: LightWalletLabels): string;
declare function copyText(text: string): Promise<boolean>;
declare function formatBalance(balance: {
    formatted: string;
    symbol: string;
} | undefined | null, maxDigits?: number): string | null;
declare function shortAddress(address: string | undefined, start?: number, end?: number): string;
declare function avatarStyle(address: string): CSSProperties;

declare const WALLET_ICONS: {
    binance: string;
    coinbase: string;
    metamask: string;
    okx: string;
    tokenpocket: string;
    trust: string;
};
declare const CHAIN_ICONS: Record<number, string>;

export { BuiltInWalletId, CHAIN_ICONS, ConnectButton, ConnectButtonCustom, DEFAULT_WALLETS, InjectedProvider, LightWalletContextValue, LightWalletLabels, LightWalletProvider, LightWalletProviderProps, QrCode, ThemeMode, WALLETS, WALLET_ICONS, WalletEntry, WalletOption, avatarStyle, copyText, detectInAppBrowser, detectInjectedWallet, detectMobile, errorMessage, externalBrowserLink, formatBalance, orderInstalled, resolveWallets, shortAddress, useLightWallet, useWalletAccount, useWalletBalance, useWalletModal, useWalletNetwork, useWalletTheme, walletByRdns };
export type { ConnectButtonCustomProps, ConnectButtonProps, ConnectButtonState, InAppBrowser, QrCodeProps, WalletAccountState, WalletBalanceState, WalletNetworkState, WalletThemeState };
