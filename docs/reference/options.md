# All options

Props of `LightWalletProvider`. Only `chains` is required, and not even that inside your own `WagmiProvider`.

## Networks

| Option | Type | What it does | Default |
| --- | --- | --- | --- |
| `chains` | List of chains | Networks you support, from `viem/chains` or [your own](../guides/networks-and-rpc.md#your-own-chain) | |
| `defaultChainId` | Number | Network to switch to from an unsupported one. Must be in `chains` | The first chain |
| `rpcUrls` | `{ [chainId]: url or list }` | [RPC URLs](../guides/networks-and-rpc.md) | Public endpoints |
| `transports` | `{ [chainId]: transport }` | [Your own transport](../guides/networks-and-rpc.md#your-own-transport) | |
| `explorer` | `{ name, url }`, or one per chain id | [Block explorer](#block-explorer) in the account view | The chain's explorer |
| `chainImages` | `{ [chainId]: url }` | [Network icons](#network-icons) | Ethereum, Polygon and BNB icons |

## Wallets

| Option | Type | What it does | Default |
| --- | --- | --- | --- |
| `wallets` | List of ids or objects | Wallets in your order, built-in or [your own](../guides/wallets.md#add-your-own-wallet) | `['metamask', 'trust', 'tokenpocket', 'binance']` |
| `showOtherWallets` | Boolean | Also lists other installed wallets | `true` |
| `connectors` | List of wagmi connectors | [Extra connectors](../guides/wallets.md#other-connectors) | |

## Look and content

| Option | Type | What it does | Default |
| --- | --- | --- | --- |
| `appName` | Text | Your name on the welcome screen | |
| `appLogo` | Image URL | Your logo on the welcome screen, shown at 60 × 60 pixels | A wallet icon |
| `showWelcome` | `true`, `false` or `'always'` | [Welcome screen](../guides/welcome-screen.md): once, never or every time | `true` |
| `welcome` | `{ title, text, steps }` | Your own welcome texts | |
| `showQrCode` | Boolean | [QR code](../guides/phones-and-qr-code.md) for phones | `true` |
| `showBalance` | Boolean | Balance in the account view | `true` |
| `theme` | `'dark'`, `'light'`, `'auto'` or an object | [Theme](../guides/theme.md) | `'dark'` |
| `showThemeToggle` | Boolean | Dark and light switch in the modal | `false` |
| `labels` | Object | [Your own texts](../guides/text-and-languages.md) | English |

## Events

| Option | Receives | When it runs |
| --- | --- | --- |
| `onConnect` | `{ address, chainId, connector, isReconnected }` | After connecting, and after a page load that restores the session |
| `onDisconnect` | Nothing | After disconnecting |
| `onError` | `(message, error)` | When connecting, switching networks or copying fails in the modal |

## Setup

| Option | Type | What it does |
| --- | --- | --- |
| `session` | Text or `null` | [Address in the first HTML](../getting-started/nextjs-app-router.md#address-in-the-first-html) |
| `config` | wagmi config | [Your own wagmi config](../guides/advanced-setup.md#your-own-wagmi-config), used in place of `chains` |
| `queryClient` | TanStack Query client | [Your own query client](../guides/advanced-setup.md#your-own-query-client) |

`chains`, `rpcUrls`, `transports`, `connectors`, `session` and each wallet's `provider` are read once, when the page loads. You can change everything else at any time.

## Block explorer

The account view links to `url/address/…`. One explorer for all networks:

```jsx
<LightWalletProvider chains={[polygon]} explorer={{ name: 'PolygonScan', url: 'https://polygonscan.com' }}>
```

Or one per network. Networks you leave out use the explorer in their chain definition:

```jsx
<LightWalletProvider
  chains={[polygon, bsc]}
  explorer={{ [bsc.id]: { name: 'BscScan', url: 'https://bscscan.com' } }}
>
```

## Network icons

Ethereum, Polygon, BNB Smart Chain, opBNB and the testnets Sepolia, Holesky, Polygon Amoy and BNB Smart Chain Testnet have an icon. Other networks show their first letter until you add one:

```jsx
<LightWalletProvider chains={[base]} chainImages={{ [base.id]: '/networks/base.svg' }}>
```

Files in your `public` folder start with `/`. An imported SVG URL works too.

## React to events

```jsx
<LightWalletProvider
  chains={[polygon]}
  onConnect={({ address, isReconnected }) => {
    if (!isReconnected) showToast(`Connected ${address}`)
  }}
  onDisconnect={() => showToast('Disconnected')}
  onError={(message) => showToast(message)}
>
```

`showToast` stands for your own function. `onConnect` does not run when a connected visitor changes the account or the network. To follow those changes, use the values from [`useWalletAccount`](hooks.md#usewalletaccount) in an effect.

Errors from your own contract calls do not reach `onError`. Handle them where you make the call, as in [Send a transaction](../guides/using-the-wallet.md#send-a-transaction).

---

Previous: [Problems and fixes](../guides/troubleshooting.md) · [All docs](../README.md) · Next: [Hooks](hooks.md)
