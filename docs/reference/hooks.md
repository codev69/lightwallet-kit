# Hooks

## `useWalletModal`

| Value | Meaning |
| --- | --- |
| `open(view?)` | Opens the modal, on a [view](#views) if you name one |
| `close()` | Closes it |
| `isOpen` | Whether it is open |

### Views

| View | Shows |
| --- | --- |
| None | The welcome screen for new visitors, then the wallet list. The account when connected |
| `connect` | The wallet list, without the welcome screen |
| `guide` | The welcome screen |
| `scan` | The QR code. On a phone, the wallet list |
| `get` | Wallets to install |
| `networks` | The network list, when connected |
| `account` | The account, when connected |

When a wallet is connected, every view except `networks` shows the account.

## `useWalletAccount`

| Value | Meaning |
| --- | --- |
| `address` | The connected address |
| `isConnected`, `status` | Connection state. `status` is `connected`, `connecting`, `reconnecting` or `disconnected` |
| `chainId`, `chain` | The wallet's network. `chain` is empty when you do not support it |
| `wrongNetwork` | Connected, but on an unsupported network |
| `connector` | The wagmi connector in use |

## `useWalletBalance`

| Value | Meaning |
| --- | --- |
| `displayBalance` | Ready to show, such as `12.3456 POL` |
| `value`, `formatted`, `symbol`, `decimals` | The parts of the balance |
| `refresh()` | Reads it again |
| `isLoading`, `isRefreshing`, `isError` | Request state |

`useWalletBalance({ enabled: false })` reads nothing.

## `useWalletNetwork`

| Value | Meaning |
| --- | --- |
| `chain`, `chainId`, `wrongNetwork` | As in `useWalletAccount` |
| `chains`, `defaultChainId` | Your networks |
| `switchNetwork(chainId?)` | Asks the wallet to switch. Without an id it goes to the default network. Rejects if the visitor declines |
| `isSwitching` | Waiting for the wallet |

## `useWalletTheme`

| Value | Meaning |
| --- | --- |
| `mode` | `dark`, `light` or `auto` |
| `resolvedMode` | What is on screen: `dark` or `light` |
| `setMode(mode)`, `toggleMode()` | Change the mode |
| `setTheme(theme)` | Changes any theme value |

`setTheme` takes the same values as the [`theme`](../guides/theme.md) option and adds them to it, for example `setTheme({ accent: '#0ea5e9' })`. The changes last until the page is reloaded or the `theme` option changes.

## `useLightWallet`

Everything the modal itself uses, for building your own screens. It has `isOpen`, `open` and `close`, your options with their defaults filled in, and:

| Value | Meaning |
| --- | --- |
| `view` | The view that was asked for, or `null` |
| `chains`, `defaultChain`, `defaultChainId` | Your networks |
| `wallets` | Your wallets as full entries, with icon, links and download page |
| `chainIcons` | Icon URL per chain id |
| `explorerFor(chainId)` | `{ name, url }` of the explorer, or `null` |
| `labels` | All texts, with yours in place |
| `themeMode`, `themeStyle`, `setTheme` | The mode, the CSS variables as a `style` object, and the function to change them |
| `report(message, error)` | Calls your `onError` |

---

Previous: [All options](options.md) · [All docs](../README.md) · Next: [Other exports](exports.md)
