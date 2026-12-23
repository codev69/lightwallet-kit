# lightwallet-kit

[![npm version](https://img.shields.io/npm/v/lightwallet-kit)](https://www.npmjs.com/package/lightwallet-kit)
[![MIT license](https://img.shields.io/npm/l/lightwallet-kit)](https://github.com/codev69/lightwallet-kit/blob/main/LICENSE)

A wallet connect modal for React and [wagmi v2](https://wagmi.sh). Wrap your dApp in one component, add one button, and visitors can connect from a browser extension, a wallet app or their phone.

[Documentation](https://github.com/codev69/lightwallet-kit/tree/main/docs) · [Changelog](https://github.com/codev69/lightwallet-kit/blob/main/CHANGELOG.md) · [Report a problem](https://github.com/codev69/lightwallet-kit/issues)

- **Any EVM chain**, with public RPC endpoints already set up for the common ones
- **Very few RPC calls**: connecting makes none, and the balance is read through the visitor's own wallet
- **Many wallets**: MetaMask, Trust Wallet, TokenPocket, Binance Wallet, OKX Wallet, Coinbase Wallet, every other installed wallet, and your own
- **Made for phones**: a sheet you can swipe away, links into wallet apps and a QR code
- **Your brand**: dark, light or automatic mode, colors, fonts, sizes, corners and every text
- **Private**: no account, no project ID, no tracking
- **JavaScript and TypeScript**, with types included

## Install

```bash
npm install lightwallet-kit wagmi@2 viem@2 @tanstack/react-query@5
```

It needs React 18 or newer. Keep the version numbers in the command, because newer major versions of these packages are not supported.

## Quick start

```jsx
import { ConnectButton, LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { polygon } from 'viem/chains'

export default function App() {
  return (
    <LightWalletProvider chains={[polygon]}>
      <ConnectButton />
    </LightWalletProvider>
  )
}
```

The same code works in `.tsx` files. Import the stylesheet after your own global CSS.

## Set up your framework

### Next.js App Router

**`app/providers.jsx`**

```jsx
'use client'

import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { bsc, polygon } from 'viem/chains'

export function Providers({ children }) {
  return (
    <LightWalletProvider chains={[polygon, bsc]} appName="My dApp">
      {children}
    </LightWalletProvider>
  )
}
```

In TypeScript, name the file `app/providers.tsx` and give `children` a type:

```tsx
import type { ReactNode } from 'react'

export function Providers({ children }: { children: ReactNode }) {
```

**`app/layout.jsx`**

```jsx
import { Providers } from './providers'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
```

Now use `<ConnectButton />` on any page. Full guide: [Next.js App Router](https://github.com/codev69/lightwallet-kit/blob/main/docs/getting-started/nextjs-app-router.md)

### Next.js Pages Router

**`pages/_app.jsx`**

```jsx
import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { bsc, polygon } from 'viem/chains'

export default function App({ Component, pageProps }) {
  return (
    <LightWalletProvider chains={[polygon, bsc]} appName="My dApp">
      <Component {...pageProps} />
    </LightWalletProvider>
  )
}
```

Full guide: [Next.js Pages Router](https://github.com/codev69/lightwallet-kit/blob/main/docs/getting-started/nextjs-pages-router.md)

### React with Vite

**`src/main.jsx`**

```jsx
import { createRoot } from 'react-dom/client'
import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { bsc, polygon } from 'viem/chains'
import { App } from './App'

createRoot(document.getElementById('root')).render(
  <LightWalletProvider chains={[polygon, bsc]} appName="My dApp">
    <App />
  </LightWalletProvider>,
)
```

Full guide: [React with Vite](https://github.com/codev69/lightwallet-kit/blob/main/docs/getting-started/react-vite.md)

Already using wagmi? See [Add it to a dApp that already uses wagmi](https://github.com/codev69/lightwallet-kit/blob/main/docs/getting-started/existing-wagmi-app.md).

## Configuration

Only `chains` is required. This example sets the options most dApps use:

```jsx
<LightWalletProvider
  chains={[polygon, bsc]}
  defaultChainId={polygon.id}
  rpcUrls={{
    [polygon.id]: 'https://polygon.example.com',
    [bsc.id]: ['https://bsc.example.com', 'https://bsc-rpc.publicnode.com'],
  }}
  wallets={['metamask', 'trust', 'tokenpocket', 'binance', 'okx', 'coinbase']}
  appName="My dApp"
  appLogo="/logo.svg"
  theme={{ mode: 'auto', accent: '#8b5cf6', radius: 24, fontFamily: 'Inter, sans-serif' }}
  showThemeToggle
  labels={{ connectWallet: 'Connect', disconnect: 'Sign out' }}
  onConnect={({ address, chainId }) => console.log('Connected', address, chainId)}
  onDisconnect={() => console.log('Disconnected')}
  onError={(message) => console.warn(message)}
>
```

| Option | Values | Default |
| --- | --- | --- |
| `chains` | Networks from `viem/chains`, or your own | Required |
| `defaultChainId` | The network to switch to from an unsupported one | The first chain |
| `rpcUrls` | One URL or a list per chain id | Public endpoints |
| `wallets` | `metamask`, `trust`, `tokenpocket`, `binance`, `okx`, `coinbase`, or your own | The first four |
| `showOtherWallets` | Also list other installed wallets | `true` |
| `appName`, `appLogo` | Your name and logo on the welcome screen | |
| `showWelcome` | `true` (once), `false` or `'always'` | `true` |
| `showQrCode` | QR code that opens your dApp in a phone wallet | `true` |
| `showBalance` | Balance in the account view | `true` |
| `theme` | `'dark'`, `'light'`, `'auto'` or an object | `'dark'` |
| `showThemeToggle` | Dark and light switch in the modal | `false` |
| `labels` | Replace or translate any text | English |

See [all options](https://github.com/codev69/lightwallet-kit/blob/main/docs/reference/options.md) and a [full configuration in JavaScript and TypeScript](https://github.com/codev69/lightwallet-kit/blob/main/docs/getting-started/full-configuration.md).

## Use the wallet in your code

The kit's hooks and all wagmi hooks work in any component inside the provider:

```jsx
'use client'

import { useWalletAccount, useWalletBalance, useWalletModal, useWalletNetwork } from 'lightwallet-kit'

export function WalletPanel() {
  const { open } = useWalletModal()
  const { address, isConnected, wrongNetwork } = useWalletAccount()
  const { displayBalance } = useWalletBalance()
  const { chain, switchNetwork } = useWalletNetwork()

  if (!isConnected) return <button onClick={() => open()}>Connect</button>
  if (wrongNetwork) return <button onClick={() => switchNetwork().catch(() => undefined)}>Switch network</button>
  return (
    <p>
      {address} on {chain?.name}: {displayBalance}
    </p>
  )
}
```

For contracts, transactions and signatures, see [Use the wallet in your code](https://github.com/codev69/lightwallet-kit/blob/main/docs/guides/using-the-wallet.md).

## Documentation

The [full documentation](https://github.com/codev69/lightwallet-kit/tree/main/docs) is on GitHub:

- **Customize:** [connect button](https://github.com/codev69/lightwallet-kit/blob/main/docs/guides/connect-button.md), [wallets](https://github.com/codev69/lightwallet-kit/blob/main/docs/guides/wallets.md), [theme](https://github.com/codev69/lightwallet-kit/blob/main/docs/guides/theme.md), [welcome screen](https://github.com/codev69/lightwallet-kit/blob/main/docs/guides/welcome-screen.md), [text and languages](https://github.com/codev69/lightwallet-kit/blob/main/docs/guides/text-and-languages.md)
- **Connect:** [networks and RPC](https://github.com/codev69/lightwallet-kit/blob/main/docs/guides/networks-and-rpc.md), [phones and the QR code](https://github.com/codev69/lightwallet-kit/blob/main/docs/guides/phones-and-qr-code.md)
- **Look up:** [options](https://github.com/codev69/lightwallet-kit/blob/main/docs/reference/options.md), [hooks](https://github.com/codev69/lightwallet-kit/blob/main/docs/reference/hooks.md), [other exports](https://github.com/codev69/lightwallet-kit/blob/main/docs/reference/exports.md)
- **Release:** [before you go live](https://github.com/codev69/lightwallet-kit/blob/main/docs/guides/going-live.md), [problems and fixes](https://github.com/codev69/lightwallet-kit/blob/main/docs/guides/troubleshooting.md)

## License

[MIT](https://github.com/codev69/lightwallet-kit/blob/main/LICENSE)
