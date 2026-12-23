# Add it to a dApp that already uses wagmi

Your contract code stays as it is. wagmi hooks keep working, because the modal uses the same wagmi connection.

1. Install `lightwallet-kit`.
2. Remove your current connect button, its provider and its stylesheet.
3. Choose one of the two ways below.
4. Put `ConnectButton` where your old button was.

## Let the kit set up wagmi

This is the shortest way. Remove `WagmiProvider`, `QueryClientProvider` and your `createConfig` file, and use `LightWalletProvider` with `chains` as shown in the guide for your framework: [Next.js App Router](nextjs-app-router.md), [Next.js Pages Router](nextjs-pages-router.md) or [Vite](react-vite.md). Move your RPC URLs to [`rpcUrls`](../guides/networks-and-rpc.md).

## Keep your own wagmi config

Put `LightWalletProvider` inside your providers and leave out `chains`:

```jsx
'use client'

import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { WagmiProvider } from 'wagmi'
import { config } from './wagmi'

export function Providers({ children }) {
  const [queryClient] = useState(() => new QueryClient())
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <LightWalletProvider appName="My dApp">{children}</LightWalletProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
```

Your config needs the `injected()` connector, which also finds wallets that do not announce themselves:

**`wagmi.js`**

```js
import { createConfig, http, injected } from 'wagmi'
import { polygon } from 'viem/chains'

export const config = createConfig({
  chains: [polygon],
  connectors: [injected()],
  transports: { [polygon.id]: http('https://polygon.example.com') },
})
```

- Do not pass `chains` here. With `chains`, the kit creates a second wagmi config, and your hooks inside it use that one.
- `rpcUrls`, `transports`, `connectors` and `session` have no effect here. Set them on your own config and `WagmiProvider`.
- Your own wallets with a `provider` field need [`createWalletConfig`](../guides/advanced-setup.md#your-own-wagmi-config) in place of `createConfig`.

---

Previous: [React with Vite](react-vite.md) · [All docs](../README.md) · Next: [Full configuration](full-configuration.md)
