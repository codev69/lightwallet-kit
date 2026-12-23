# Wallets

Installed wallets are found and listed automatically. `wallets` sets which ones come first, which ones phones can open, and which ones visitors can install:

```jsx
<LightWalletProvider chains={[polygon]} wallets={['metamask', 'trust', 'okx', 'coinbase']}>
```

| Id | Wallet | In the default list |
| --- | --- | --- |
| `metamask` | MetaMask | Yes |
| `trust` | Trust Wallet | Yes |
| `tokenpocket` | TokenPocket | Yes |
| `binance` | Binance Wallet | Yes |
| `okx` | OKX Wallet | |
| `coinbase` | Coinbase Wallet | |

To hide installed wallets that are not in your list, add `showOtherWallets={false}`.

## Add your own wallet

Put an object in the list. Only `name` is required. Add the other fields the wallet supports:

**`wallets.js`**

```js
export const wallets = [
  'metamask',
  'trust',
  {
    name: 'Bitget Wallet',
    icon: '/wallets/bitget.svg',
    rdns: 'com.bitget.web3',
    provider: 'bitkeep.ethereum',
    isInjected: 'isBitKeep',
    deepLink: 'https://bkcode.vip?action=dapp&url={url}',
    installUrl: 'https://web3.bitget.com/en/wallet-download',
  },
]
```

**`wallets.ts`**

```ts
import type { WalletOption } from 'lightwallet-kit'

export const wallets: WalletOption[] = [
  'metamask',
  'trust',
  {
    name: 'Bitget Wallet',
    icon: '/wallets/bitget.svg',
    rdns: 'com.bitget.web3',
    provider: 'bitkeep.ethereum',
    isInjected: 'isBitKeep',
    deepLink: 'https://bkcode.vip?action=dapp&url={url}',
    installUrl: 'https://web3.bitget.com/en/wallet-download',
  },
]
```

```jsx
<LightWalletProvider chains={[polygon]} wallets={wallets}>
```

| Field | What it does |
| --- | --- |
| `name` | Name in every list |
| `icon` | Image URL. An imported SVG works too |
| `rdns` | The wallet's EIP-6963 name. Links the installed extension to this entry |
| `provider` | Where the extension puts itself on `window`, for wallets without EIP-6963. `bitkeep.ethereum` means `window.bitkeep.ethereum` |
| `isInjected` | The flag on `window.ethereum` in the wallet's own browser, or a function that checks it |
| `deepLink` | Opens a page in the wallet app. `{url}` is your page, `{urlWithoutProtocol}` the same without `https://`, `{chainId}` the default network. Can also be a function `(url, chainId) => link` |
| `installUrl` | Download page |
| `id` | Defaults to the name in lower case. Use a built-in id to change that wallet, such as `{ id: 'okx', name: 'OKX' }` |

You find these values in the wallet's developer documentation.

## Other connectors

`connectors` takes any [wagmi connector](https://wagmi.sh/react/api/connectors). It appears in the list with its own name and icon. If the connector reports a pairing link, the modal shows it as a QR code:

```jsx
<LightWalletProvider chains={[polygon]} connectors={[myConnector()]}>
```

---

Previous: [Use the wallet in your code](using-the-wallet.md) · [All docs](../README.md) · Next: [Phones and the QR code](phones-and-qr-code.md)
