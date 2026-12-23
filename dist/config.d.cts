import { CreateConfigParameters, CreateConnectorFn, Storage, Config } from 'wagmi';
import { Chain, Transport } from 'viem';
import { WalletOption } from './client.cjs';
import '@tanstack/react-query';
import 'react';

type Chains = readonly [Chain, ...Chain[]];
type CreateWalletConfigOptions<chains extends Chains> = Omit<CreateConfigParameters<chains>, 'chains' | 'client' | 'connectors' | 'multiInjectedProviderDiscovery' | 'ssr' | 'storage' | 'transports'> & {
    /** EVM chains your dApp supports. The first one is the default. */
    chains: chains;
    /** RPC URL per chain id, or several that are tried in order. Defaults to tested public endpoints. */
    rpcUrls?: Partial<Record<chains[number]['id'], string | readonly string[]>>;
    /** Your own viem transport per chain id. Wins over `rpcUrls`. */
    transports?: Partial<Record<chains[number]['id'], Transport>>;
    /** Wallets to offer, in order: built-in ids or your own wallets. */
    wallets?: readonly WalletOption[];
    /** Extra wagmi connectors. */
    connectors?: readonly CreateConnectorFn[];
    /** True when a server renders the page. Keeps the session in a cookie unless you pass `storage`. */
    ssr?: boolean;
    /** Where the session is kept. Default: `localStorage`, or a cookie with `ssr`. */
    storage?: Storage | null;
};
declare const SESSION_COOKIE = "wagmi.store";

declare const PUBLIC_RPC_URLS: Record<number, readonly string[]>;

/** A wagmi config with wallet detection, tested public RPC endpoints and a slow polling interval. */
declare function createWalletConfig<const chains extends Chains>(options: CreateWalletConfigOptions<chains>): Config<chains>;

export { PUBLIC_RPC_URLS, SESSION_COOKIE, createWalletConfig };
export type { CreateWalletConfigOptions };
