# Next.js App Router

## JavaScript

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

**`app/page.jsx`**

```jsx
import { ConnectButton } from 'lightwallet-kit'

export default function Page() {
  return <ConnectButton />
}
```

## TypeScript

**`app/providers.tsx`**

```tsx
'use client'

import type { ReactNode } from 'react'
import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { bsc, polygon } from 'viem/chains'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LightWalletProvider chains={[polygon, bsc]} appName="My dApp">
      {children}
    </LightWalletProvider>
  )
}
```

**`app/layout.tsx`**

```tsx
import type { ReactNode } from 'react'
import { Providers } from './providers'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
```

**`app/page.tsx`**

```tsx
import { ConnectButton } from 'lightwallet-kit'

export default function Page() {
  return <ConnectButton />
}
```

To show a returning visitor's address without a flash of "Connect Wallet", see [Address in the first HTML](#address-in-the-first-html).

## Address in the first HTML

By default the server renders "Connect Wallet", and a returning visitor's address appears a moment later. To render the address on the server, pass it the wallet session cookie. This needs a page that is rendered on every request.

### JavaScript

**`app/layout.jsx`**

```jsx
import { cookies } from 'next/headers'
import { SESSION_COOKIE } from 'lightwallet-kit/config'
import { Providers } from './providers'

export default async function RootLayout({ children }) {
  const session = (await cookies()).get(SESSION_COOKIE)?.value
  return (
    <html lang="en">
      <body>
        <Providers session={session}>{children}</Providers>
      </body>
    </html>
  )
}
```

**`app/providers.jsx`**

```jsx
'use client'

import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { bsc, polygon } from 'viem/chains'

export function Providers({ children, session }) {
  return (
    <LightWalletProvider chains={[polygon, bsc]} session={session}>
      {children}
    </LightWalletProvider>
  )
}
```

### TypeScript

**`app/layout.tsx`**

```tsx
import type { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { SESSION_COOKIE } from 'lightwallet-kit/config'
import { Providers } from './providers'

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = (await cookies()).get(SESSION_COOKIE)?.value
  return (
    <html lang="en">
      <body>
        <Providers session={session}>{children}</Providers>
      </body>
    </html>
  )
}
```

**`app/providers.tsx`**

```tsx
'use client'

import type { ReactNode } from 'react'
import { LightWalletProvider } from 'lightwallet-kit'
import 'lightwallet-kit/styles.css'
import { bsc, polygon } from 'viem/chains'

export function Providers({ children, session }: { children: ReactNode; session?: string }) {
  return (
    <LightWalletProvider chains={[polygon, bsc]} session={session}>
      {children}
    </LightWalletProvider>
  )
}
```

Pass only this one cookie. The full cookie header would put your visitors' login cookies into the page.

With `session`, the wallet session is kept in a cookie in place of `localStorage`. The cookie lasts until the browser is closed.

In the Pages Router, return `session: req.cookies[SESSION_COOKIE] ?? null` from `getServerSideProps`, and set `session={pageProps.session}` on the provider in `_app`.

---

Previous: [Installation](installation.md) · [All docs](../README.md) · Next: [Next.js Pages Router](nextjs-pages-router.md)
