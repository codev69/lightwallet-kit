# Networks and RPC

These networks work without an RPC URL: Ethereum, Optimism, BNB Smart Chain, Polygon, Base, Arbitrum One, Avalanche, and the testnets Sepolia, Polygon Amoy and BNB Smart Chain Testnet. Each has two free public endpoints. If one fails, the other answers. Every other chain uses the endpoint in its chain definition.

To use your own, set one URL or a list that is tried in order:

```jsx
<LightWalletProvider
  chains={[polygon, bsc]}
  rpcUrls={{
    [polygon.id]: 'https://polygon.example.com',
    [bsc.id]: ['https://bsc.example.com', 'https://bsc-rpc.publicnode.com'],
  }}
>
```

Public endpoints have limits and can change, so a busy dApp should use its own. An RPC URL in a web page is visible to visitors. If yours contains a key, restrict it to your domain in the provider's settings.

## How calls are kept low

- Connecting, reconnecting and switching networks make no RPC calls.
- The balance is read through the visitor's wallet, which uses its own endpoint. Yours is only used if the wallet does not answer.
- The balance is kept for 60 seconds and never polled. The account view has a refresh button.
- Nothing is read while the wallet is on an unsupported network.
- Your own wagmi reads are kept for 30 seconds, are not repeated when the window gets focus, and are retried once. With [your own query client](advanced-setup.md#your-own-query-client), your settings count.
- Contract reads made at the same time are sent as one call.
- Hooks that watch the chain check every 5 seconds, not at every block.

In your own code, `useReadContracts` reads many values in one call. A longer `staleTime` saves the most:

```jsx
useReadContract({ ...token, functionName: 'totalSupply', query: { staleTime: 5 * 60_000 } })
```

After a transaction, call `refresh()` from `useWalletBalance` to update the balance.

## RPC URLs from environment variables

An empty list means the public endpoints, so the dApp still works when the variable is missing.

Next.js:

```jsx
rpcUrls={{ [polygon.id]: process.env.NEXT_PUBLIC_POLYGON_RPC ?? [] }}
```

Vite:

```jsx
rpcUrls={{ [polygon.id]: import.meta.env.VITE_POLYGON_RPC ?? [] }}
```

The prefixes `NEXT_PUBLIC_` and `VITE_` are required. They also mean that visitors can read the value, so never use them for a secret. Set the variables at your hosting provider too, then deploy again.

## Your own chain

Any EVM chain works, also one that is not in `viem/chains`:

**`chains.js`**

```js
import { defineChain } from 'viem'

export const myChain = defineChain({
  id: 123456,
  name: 'My Chain',
  nativeCurrency: { name: 'My Coin', symbol: 'MINE', decimals: 18 },
  rpcUrls: { default: { http: ['https://rpc.example.com'] } },
  blockExplorers: { default: { name: 'Explorer', url: 'https://explorer.example.com' } },
})
```

```jsx
<LightWalletProvider chains={[myChain]} chainImages={{ [myChain.id]: '/networks/my-chain.svg' }}>
```

If the visitor's wallet does not know the chain, it is asked to add it with the name, coin, RPC URL and explorer from this definition. That RPC URL has to be public.

`testnet: true` adds a "Testnet" tag in the network list.

## Your own transport

For WebSockets, headers or other viem settings, pass a [viem transport](https://viem.sh/docs/clients/intro#transports) per chain id. It wins over `rpcUrls`:

```jsx
import { http, webSocket } from 'viem'

<LightWalletProvider
  chains={[polygon, bsc]}
  transports={{
    [polygon.id]: webSocket('wss://polygon.example.com'),
    [bsc.id]: http('https://bsc.example.com', { timeout: 20_000 }),
  }}
>
```

---

Previous: [Text and languages](text-and-languages.md) · [All docs](../README.md) · Next: [Advanced setup](advanced-setup.md)
