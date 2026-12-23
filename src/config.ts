import type { Config } from 'wagmi'
import { cookieSession, setupConfig, type Chains, type CreateWalletConfigOptions } from './setup'

export { PUBLIC_RPC_URLS } from './rpc'
export { SESSION_COOKIE } from './setup'
export type { CreateWalletConfigOptions }

/** A wagmi config with wallet detection, tested public RPC endpoints and a slow polling interval. */
export function createWalletConfig<const chains extends Chains>(
  options: CreateWalletConfigOptions<chains>,
): Config<chains> {
  return setupConfig(options, options.ssr ? cookieSession() : undefined)
}
