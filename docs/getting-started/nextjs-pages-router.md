# Next.js Pages Router

## JavaScript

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

**`pages/index.jsx`**

```jsx
import { ConnectButton } from 'lightwallet-kit'

export default function Home() {
  return <ConnectButton />
}
```

## TypeScript

**`pages/_app.tsx`**

```tsx
import type { AppProps } from 'next/app'
import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { bsc, polygon } from 'viem/chains'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <LightWalletProvider chains={[polygon, bsc]} appName="My dApp">
      <Component {...pageProps} />
    </LightWalletProvider>
  )
}
```

**`pages/index.tsx`**

```tsx
import { ConnectButton } from 'lightwallet-kit'

export default function Home() {
  return <ConnectButton />
}
```

---

Previous: [Next.js App Router](nextjs-app-router.md) · [All docs](../README.md) · Next: [React with Vite](react-vite.md)
