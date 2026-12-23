import { QueryClient } from '@tanstack/react-query';
import { CSSProperties, ReactNode } from 'react';
import { Chain, Address, Transport } from 'viem';
import { Connector, CreateConnectorFn, Config } from 'wagmi';

declare const LABELS: {
    connectWallet: string;
    wrongNetwork: string;
    back: string;
    close: string;
    help: string;
    useLightMode: string;
    useDarkMode: string;
    installed: string;
    recent: string;
    connected: string;
    testnet: string;
    get: string;
    getNamed: string;
    welcome: string;
    welcomeTo: string;
    welcomeText: string;
    stepGet: string;
    stepChoose: string;
    stepApprove: string;
    getStarted: string;
    chooseWallet: string;
    noWalletYet: string;
    noWalletQuestion: string;
    getWallet: string;
    usePhone: string;
    qrCode: string;
    scanTitle: string;
    scanWithCamera: string;
    scanWithWallet: string;
    scanToConnect: string;
    openText: string;
    opening: string;
    openFailed: string;
    openHelp: string;
    copyLink: string;
    linkCopied: string;
    openWalletApp: string;
    leaveTitle: string;
    leaveText: string;
    openBrowser: string;
    leaveHelp: string;
    leaveManually: string;
    showWallets: string;
    getTitle: string;
    getText: string;
    noWalletFound: string;
    noWalletFoundText: string;
    continueIn: string;
    approveConnection: string;
    approveSwitch: string;
    declined: string;
    declinedText: string;
    failed: string;
    tryAgain: string;
    account: string;
    copyAddress: string;
    addressCopied: string;
    explorer: string;
    balanceLoading: string;
    balanceError: string;
    refreshBalance: string;
    disconnect: string;
    wrongNetworkText: string;
    unsupportedNetworkText: string;
    switchTo: string;
    chooseNetwork: string;
    checkWallet: string;
    networks: string;
    networksText: string;
    errorCancelled: string;
    errorPending: string;
    errorNotFound: string;
    errorUnknown: string;
    errorCopy: string;
};
type LightWalletLabels = typeof LABELS;

type BuiltInWalletId = 'metamask' | 'trust' | 'tokenpocket' | 'binance' | 'okx' | 'coinbase';
type InjectedProvider = Record<string, unknown>;
interface CustomWallet {
    /** Shown in every list. */
    name: string;
    /** Defaults to the name in lower case. Use a built-in id to change that wallet. */
    id?: string;
    /** Image URL or data URI. */
    icon?: string;
    /** EIP-6963 identifier. Links an installed wallet to this entry. */
    rdns?: string | readonly string[];
    /** Path of the provider on `window` when the wallet does not support EIP-6963, such as `myWallet.ethereum`. */
    provider?: string;
    /** Flag on `window.ethereum` inside the wallet's own browser, such as `isMyWallet`, or a check function. */
    isInjected?: string | ((provider: InjectedProvider) => boolean);
    /** Opens a page inside the wallet app. `{url}`, `{urlWithoutProtocol}` and `{chainId}` are filled in. */
    deepLink?: string | ((url: string, chainId: number) => string);
    /** Download page. */
    installUrl?: string;
}
type WalletOption = BuiltInWalletId | CustomWallet | (Partial<CustomWallet> & {
    id: BuiltInWalletId;
});
interface WalletEntry {
    id: string;
    name: string;
    icon: string | null;
    rdns: readonly string[];
    provider?: string;
    isInjected?: (provider: InjectedProvider) => boolean;
    deepLink?: (url: string, chainId: number) => string;
    installUrl?: string;
}
interface ExplorerInfo {
    name: string;
    url: string;
}
type ThemeMode = 'dark' | 'light' | 'auto';
interface LightWalletThemeColors {
    /** Buttons, links, focus rings and the loader. */
    accent?: string;
    /** Text on the accent color. Picked automatically from a hex accent. */
    accentForeground?: string;
    /** Modal background. */
    background?: string;
    /** Primary text. */
    foreground?: string;
    /** Secondary text. */
    muted?: string;
    /** Background of rows and icon buttons. */
    surface?: string;
    border?: string;
    danger?: string;
    success?: string;
    /** Backdrop behind the modal. */
    overlay?: string;
}
interface LightWalletTheme extends LightWalletThemeColors {
    /** `auto` follows the operating system. Default `dark`. */
    mode?: ThemeMode;
    /** Colors for dark mode only. They win over the shared colors. */
    dark?: LightWalletThemeColors;
    /** Colors for light mode only. They win over the shared colors. */
    light?: LightWalletThemeColors;
    fontFamily?: string;
    /** Base text size; every text scales with it. Number = px. Default 16. */
    fontSize?: number | string;
    /** Modal corners. Number = px. Default 32. */
    radius?: number | string;
    /** Connect button corners. Number = px. Default 999. */
    buttonRadius?: number | string;
    /** Modal width on larger screens. Number = px. Default 372. */
    width?: number | string;
    zIndex?: number;
}
interface WelcomeContent {
    title?: string;
    text?: string;
    steps?: ReadonlyArray<{
        title: string;
        text?: string;
    }>;
}
type WalletModalView = 'connect' | 'account' | 'networks' | 'get' | 'guide' | 'scan';
interface ConnectInfo {
    address: Address;
    chainId: number;
    connector: Connector;
    /** True when an earlier session was restored on page load. */
    isReconnected: boolean;
}
interface LightWalletSetup {
    /** EVM chains your dApp supports. The first one is the default. */
    chains?: readonly [Chain, ...Chain[]];
    /** RPC URL per chain id, or several that are tried in order. Defaults to tested public endpoints. */
    rpcUrls?: Record<number, string | readonly string[]>;
    /** Your own viem transport per chain id. Wins over `rpcUrls`. */
    transports?: Record<number, Transport>;
    /** Extra wagmi connectors. A pairing link from a connector is shown as a QR code. */
    connectors?: readonly CreateConnectorFn[];
    /** Your own wagmi config, instead of `chains`. */
    config?: Config;
    /** Your own TanStack Query client. */
    queryClient?: QueryClient;
    /** Value of the `SESSION_COOKIE` cookie, read on the server, to show the address in the first HTML. */
    session?: string | null;
}
interface LightWalletOptions {
    /** Wallets to offer, in order: built-in ids or your own wallets. */
    wallets?: readonly WalletOption[];
    /** Also list installed wallets that are not in `wallets`. Default true. */
    showOtherWallets?: boolean;
    /** Chain to switch to when the wallet is on an unsupported one. Default: the first chain. */
    defaultChainId?: number;
    /** Your dApp's name, used on the welcome screen. */
    appName?: string;
    /** Your dApp's logo on the welcome screen. */
    appLogo?: string;
    /** Welcome screen with the steps to connect: once per visitor, `always`, or never. Default true. */
    showWelcome?: boolean | 'always';
    /** Your own welcome title, text and steps. */
    welcome?: WelcomeContent;
    /** QR code that opens your dApp in a phone wallet. Default true. */
    showQrCode?: boolean;
    /** Native balance in the account view. Default true. */
    showBalance?: boolean;
    theme?: LightWalletTheme | ThemeMode;
    /** Dark and light switch in the modal header. Default false. */
    showThemeToggle?: boolean;
    /** Replace any text, for example to translate the modal. */
    labels?: Partial<LightWalletLabels>;
    /** One explorer for every chain, or one per chain id. Default: each chain's own explorer. */
    explorer?: ExplorerInfo | Record<number, ExplorerInfo>;
    /** Icon URL per chain id. */
    chainImages?: Record<number, string>;
    onConnect?: (info: ConnectInfo) => void;
    onDisconnect?: () => void;
    /** Called with a message you can show to the user, and the original error. */
    onError?: (message: string, error: unknown) => void;
}
interface LightWalletProviderProps extends LightWalletSetup, LightWalletOptions {
    children?: ReactNode;
}
interface LightWalletContextValue {
    isOpen: boolean;
    view: WalletModalView | null;
    open: (view?: WalletModalView) => void;
    close: () => void;
    report: (message: string, error: unknown) => void;
    chains: readonly Chain[];
    defaultChainId: number;
    defaultChain: Chain | undefined;
    wallets: WalletEntry[];
    showOtherWallets: boolean;
    appName: string | undefined;
    appLogo: string | undefined;
    showWelcome: boolean | 'always';
    welcome: WelcomeContent | undefined;
    showQrCode: boolean;
    showBalance: boolean;
    showThemeToggle: boolean;
    labels: LightWalletLabels;
    explorerFor: (chainId: number) => ExplorerInfo | null;
    chainIcons: Record<number, string>;
    themeMode: ThemeMode;
    themeStyle: CSSProperties;
    setTheme: (theme: LightWalletTheme | ThemeMode) => void;
}

export { LABELS as L };
export type { BuiltInWalletId as B, ConnectInfo as C, ExplorerInfo as E, InjectedProvider as I, ThemeMode as T, WalletEntry as W, CustomWallet as a, LightWalletContextValue as b, LightWalletLabels as c, LightWalletOptions as d, LightWalletProviderProps as e, LightWalletSetup as f, LightWalletTheme as g, LightWalletThemeColors as h, WalletModalView as i, WalletOption as j, WelcomeContent as k };
