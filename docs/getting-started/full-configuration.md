# Full configuration

Only `chains` is required, so delete what you do not need. This version keeps the settings in one file and the provider in another. It is written for Next.js. For Vite, change the two `process.env.NEXT_PUBLIC_` names as shown in [RPC URLs from environment variables](../guides/networks-and-rpc.md#rpc-urls-from-environment-variables), and leave out `'use client'`.

## JavaScript

**`wallet.config.js`**

```js
import { bsc, polygon } from 'viem/chains'

export const chains = [polygon, bsc]

export const rpcUrls = {
  [polygon.id]: process.env.NEXT_PUBLIC_POLYGON_RPC ?? [],
  [bsc.id]: process.env.NEXT_PUBLIC_BSC_RPC ?? [],
}

export const wallets = ['metamask', 'trust', 'tokenpocket', 'binance', 'okx', 'coinbase']

export const theme = {
  mode: 'auto',
  accent: '#8b5cf6',
  dark: { background: '#14101f' },
  light: { background: '#ffffff' },
  fontFamily: 'Inter, sans-serif',
  fontSize: 16,
  radius: 24,
  buttonRadius: 12,
  width: 380,
}

export const welcome = {
  title: 'Welcome aboard',
  text: 'Connect a wallet to start.',
  steps: [{ title: 'Get a wallet' }, { title: 'Connect' }, { title: 'Start' }],
}

export const labels = {
  connectWallet: 'Connect',
  disconnect: 'Sign out',
}

export const explorer = {
  [polygon.id]: { name: 'PolygonScan', url: 'https://polygonscan.com' },
  [bsc.id]: { name: 'BscScan', url: 'https://bscscan.com' },
}

export const chainImages = {
  [polygon.id]: '/networks/polygon.svg',
}
```

**`app/providers.jsx`**

```jsx
'use client'

import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { chainImages, chains, explorer, labels, rpcUrls, theme, wallets, welcome } from '../wallet.config'

export function Providers({ children }) {
  return (
    <LightWalletProvider
      chains={chains}
      rpcUrls={rpcUrls}
      defaultChainId={chains[0].id}
      wallets={wallets}
      showOtherWallets
      appName="My dApp"
      appLogo="/logo.svg"
      showWelcome
      welcome={welcome}
      showQrCode
      showBalance
      showThemeToggle
      theme={theme}
      labels={labels}
      explorer={explorer}
      chainImages={chainImages}
      onConnect={({ address, chainId }) => console.log('Connected', address, chainId)}
      onDisconnect={() => console.log('Disconnected')}
      onError={(message) => console.warn(message)}
    >
      {children}
    </LightWalletProvider>
  )
}
```

## TypeScript

**`wallet.config.ts`**

```ts
import type { ExplorerInfo, LightWalletLabels, LightWalletTheme, WalletOption, WelcomeContent } from 'lightwallet-kit'
import { bsc, polygon } from 'viem/chains'

export const chains = [polygon, bsc] as const

export const rpcUrls: Record<number, string | readonly string[]> = {
  [polygon.id]: process.env.NEXT_PUBLIC_POLYGON_RPC ?? [],
  [bsc.id]: process.env.NEXT_PUBLIC_BSC_RPC ?? [],
}

export const wallets: WalletOption[] = ['metamask', 'trust', 'tokenpocket', 'binance', 'okx', 'coinbase']

export const theme: LightWalletTheme = {
  mode: 'auto',
  accent: '#8b5cf6',
  dark: { background: '#14101f' },
  light: { background: '#ffffff' },
  fontFamily: 'Inter, sans-serif',
  fontSize: 16,
  radius: 24,
  buttonRadius: 12,
  width: 380,
}

export const welcome: WelcomeContent = {
  title: 'Welcome aboard',
  text: 'Connect a wallet to start.',
  steps: [{ title: 'Get a wallet' }, { title: 'Connect' }, { title: 'Start' }],
}

export const labels: Partial<LightWalletLabels> = {
  connectWallet: 'Connect',
  disconnect: 'Sign out',
}

export const explorer: Record<number, ExplorerInfo> = {
  [polygon.id]: { name: 'PolygonScan', url: 'https://polygonscan.com' },
  [bsc.id]: { name: 'BscScan', url: 'https://bscscan.com' },
}

export const chainImages: Record<number, string> = {
  [polygon.id]: '/networks/polygon.svg',
}
```

**`app/providers.tsx`**

```tsx
'use client'

import type { ReactNode } from 'react'
import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { chainImages, chains, explorer, labels, rpcUrls, theme, wallets, welcome } from '../wallet.config'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LightWalletProvider
      chains={chains}
      rpcUrls={rpcUrls}
      defaultChainId={chains[0].id}
      wallets={wallets}
      showOtherWallets
      appName="My dApp"
      appLogo="/logo.svg"
      showWelcome
      welcome={welcome}
      showQrCode
      showBalance
      showThemeToggle
      theme={theme}
      labels={labels}
      explorer={explorer}
      chainImages={chainImages}
      onConnect={({ address, chainId }) => console.log('Connected', address, chainId)}
      onDisconnect={() => console.log('Disconnected')}
      onError={(message) => console.warn(message)}
    >
      {children}
    </LightWalletProvider>
  )
}
```

---

Previous: [Add it to a dApp that already uses wagmi](existing-wagmi-app.md) · [All docs](../README.md) · Next: [Connect button](../guides/connect-button.md)
