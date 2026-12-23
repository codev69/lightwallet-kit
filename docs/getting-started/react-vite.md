# React with Vite

The same code works in any React app that renders in the browser.

## JavaScript

**`src/main.jsx`**

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { bsc, polygon } from 'viem/chains'
import { App } from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LightWalletProvider chains={[polygon, bsc]} appName="My dApp">
      <App />
    </LightWalletProvider>
  </StrictMode>,
)
```

**`src/App.jsx`**

```jsx
import { ConnectButton } from 'lightwallet-kit'

export function App() {
  return <ConnectButton />
}
```

## TypeScript

**`src/main.tsx`**

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { bsc, polygon } from 'viem/chains'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LightWalletProvider chains={[polygon, bsc]} appName="My dApp">
      <App />
    </LightWalletProvider>
  </StrictMode>,
)
```

**`src/App.tsx`**

```tsx
import { ConnectButton } from 'lightwallet-kit'

export function App() {
  return <ConnectButton />
}
```

---

Previous: [Next.js Pages Router](nextjs-pages-router.md) · [All docs](../README.md) · Next: [Add it to a dApp that already uses wagmi](existing-wagmi-app.md)
