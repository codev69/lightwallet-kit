# Connect button

```jsx
<ConnectButton size="lg" showBalance label="Connect" />
```

| Prop | Values | Default |
| --- | --- | --- |
| `size` | `sm`, `md`, `lg` | `md` |
| `showBalance` | Shows the native balance next to the address | `false` |
| `label` | Text before connecting | `Connect Wallet` |
| `wrongNetworkLabel` | Text on an unsupported network | `Wrong network` |
| `className`, `style` | Your own styles | |

## Your own button

`ConnectButton.Custom` gives you the wallet state and lets you render anything.

**`components/WalletButton.jsx`**

```jsx
'use client'

import { ConnectButton } from 'lightwallet-kit'

export function WalletButton() {
  return (
    <ConnectButton.Custom showBalance>
      {({ isConnected, wrongNetwork, displayAddress, displayBalance, open }) => (
        <button type="button" onClick={() => open()}>
          {!isConnected ? 'Sign in' : wrongNetwork ? 'Switch network' : `${displayAddress} ${displayBalance ?? ''}`}
        </button>
      )}
    </ConnectButton.Custom>
  )
}
```

The function receives:

| Value | Meaning |
| --- | --- |
| `address`, `displayAddress` | The full address, and a short one such as `0x1234…abcd` |
| `isConnected`, `isConnecting`, `status` | Connection state |
| `wrongNetwork` | Connected, but on an unsupported network |
| `chain`, `chainId` | The wallet's network |
| `chains`, `defaultChainId` | Your networks |
| `connector` | The wagmi connector in use |
| `displayBalance`, `balance` | The text to show, and everything from [`useWalletBalance`](../reference/hooks.md#usewalletbalance). Both need `showBalance` |
| `open(view?)`, `close()`, `isOpen` | The modal, as in [`useWalletModal`](../reference/hooks.md#usewalletmodal) |

`ConnectButtonCustom` is the same component as a separate export.

## Style only the button

Set the [CSS variables](theme.md#with-css) on your own class. The modal keeps its look:

```jsx
<ConnectButton className="header-wallet" />
```

```css
.header-wallet {
  --lwk-accent: #111827;
  --lwk-accent-fg: #ffffff;
}
```

---

Previous: [Full configuration](../getting-started/full-configuration.md) · [All docs](../README.md) · Next: [Use the wallet in your code](using-the-wallet.md)
