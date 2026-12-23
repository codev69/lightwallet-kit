# Advanced setup

## Your own wagmi config

If you need the config outside of React, create it yourself and pass it on.

**`wagmi.js`**

```js
import { createWalletConfig } from 'lightwallet-kit/config'
import { bsc, polygon } from 'viem/chains'

export const config = createWalletConfig({
  chains: [polygon, bsc],
  wallets: ['metamask', 'trust', { name: 'My Wallet', provider: 'myWallet.ethereum' }],
  ssr: true,
})
```

**`wagmi.ts`**

```ts
import { createWalletConfig } from 'lightwallet-kit/config'
import { bsc, polygon } from 'viem/chains'

export const config = createWalletConfig({
  chains: [polygon, bsc],
  wallets: ['metamask', 'trust', { name: 'My Wallet', provider: 'myWallet.ethereum' }],
  ssr: true,
})

declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}
```

```jsx
<LightWalletProvider config={config} session={session}>
```

Leave out `chains`, `rpcUrls`, `transports` and `connectors` on the provider, because they come from the config. `wallets` comes from the config too, unless you also set it on the provider. The `Register` part gives wagmi hooks your exact chain ids.

| Option | What it does | Default |
| --- | --- | --- |
| `chains` | Networks you support. Required | |
| `rpcUrls`, `transports` | As on the provider | Public endpoints |
| `wallets` | As on the provider | The default list |
| `connectors` | Extra wagmi connectors | |
| `ssr` | Set it to `true` when a server renders your pages. Keeps the session in a cookie | `false` |
| `storage` | A wagmi storage for the session | `localStorage`, or a cookie with `ssr` |
| `pollingInterval` | Milliseconds between checks for hooks that watch the chain | `5000` |

It also takes most other options of wagmi's [`createConfig`](https://wagmi.sh/react/api/createConfig), such as `batch`.

## Read the wallet outside of React

With your own config, wagmi actions work in any file that runs in the browser:

```js
import { getAccount, watchAccount } from 'wagmi/actions'
import { config } from './wagmi'

export const currentAddress = () => getAccount(config).address

export const onAddressChange = (callback) =>
  watchAccount(config, { onChange: ({ address }) => callback(address) })
```

`watchAccount` returns a function that stops watching.

## Your own query client

To change how long reads are kept, pass your own TanStack Query client. It replaces the kit's settings, so repeat the ones you want to keep:

```jsx
const [queryClient] = useState(
  () =>
    new QueryClient({
      defaultOptions: {
        queries: { staleTime: 60_000, refetchOnWindowFocus: false, refetchOnReconnect: false, retry: 1 },
      },
    }),
)

<LightWalletProvider chains={[polygon]} queryClient={queryClient}>
```

A `QueryClientProvider` around the kit is used automatically. The wallet balance keeps its own settings either way.

If your dApp already has its own `WagmiProvider`, see [Keep your own wagmi config](../getting-started/existing-wagmi-app.md#keep-your-own-wagmi-config).

---

Previous: [Networks and RPC](networks-and-rpc.md) · [All docs](../README.md) · Next: [Security and privacy](security-and-privacy.md)
