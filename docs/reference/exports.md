# Other exports

## Components

| Component | What it does |
| --- | --- |
| `LightWalletProvider` | [Setup and options](options.md) |
| `ConnectButton`, `ConnectButton.Custom` | [Connect button](../guides/connect-button.md) |
| `ConnectButtonCustom` | The same as `ConnectButton.Custom` |
| `QrCode` | Draws `value` as a QR code. `label` is the text for screen readers. It fills the width of its parent, and shows nothing for texts over 2331 bytes |

```jsx
<div style={{ width: 200 }}>
  <QrCode value="https://example.com" label="Link to example.com" />
</div>
```

## Helpers

| Function | Result |
| --- | --- |
| `shortAddress(address, start?, end?)` | `0x1234…abcd`. Keeps 6 characters at the start and 4 at the end |
| `formatBalance({ formatted, symbol }, maxDigits?)` | `12.3456 POL`. Keeps 4 decimals, or 6 for amounts below 1 |
| `errorMessage(error, labels?)` | A short text for a wallet or wagmi error |
| `avatarStyle(address)` | A `style` object with the color circle of an address |
| `copyText(text)` | Copies the text. A promise of `true` or `false` |
| `detectMobile()` | `true` on phones and tablets. Always `false` on the server |
| `detectInAppBrowser(userAgent?)` | `'known'` inside a known chat or social app, `'unknown'` inside any other app, `null` in a normal browser |
| `externalBrowserLink(url, userAgent?)` | A link that opens the page in the phone's own browser from [inside another app](../guides/phones-and-qr-code.md#links-shared-in-chat-apps), or `null` when that app allows none |
| `resolveWallets(list?)` | Full wallet entries for a `wallets` list |
| `walletByRdns(rdns, list?)` | The wallet with this EIP-6963 name, or `null` |
| `detectInjectedWallet(provider, list?)` | The wallet behind a provider such as `window.ethereum` |
| `orderInstalled(items, list, showOthers)` | Sorts installed wallets in the order of your list |

`errorMessage` gives these texts:

| Error | Text |
| --- | --- |
| The visitor declined (`4001`) | Request cancelled |
| A request is already waiting in the wallet (`-32002`) | Open your wallet, a request is waiting |
| The wallet is not there | Wallet not found. Unlock it and try again. |
| Anything else | The short message of the error |

To get your own texts, pass the labels: `errorMessage(error, labels)` with `labels` from [`useLightWallet`](hooks.md#uselightwallet).

## Constants

| Name | Content |
| --- | --- |
| `WALLETS` | The built-in wallets by id |
| `DEFAULT_WALLETS` | The ids in the default list |
| `WALLET_ICONS` | Wallet icons by id, as image URLs |
| `CHAIN_ICONS` | Network icons by chain id, as image URLs |
| `PUBLIC_RPC_URLS` | The public endpoints by chain id |
| `LABELS` | The English texts |
| `SESSION_COOKIE` | Name of the session cookie |

## `lightwallet-kit/config`

This entry has no React in it, so you can use it in server code. It exports `createWalletConfig`, `PUBLIC_RPC_URLS`, `SESSION_COOKIE` and the type `CreateWalletConfigOptions`.

## Types

| For | Types |
| --- | --- |
| Provider | `LightWalletProviderProps`, `LightWalletOptions`, `LightWalletSetup`, `ConnectInfo`, `ExplorerInfo`, `WelcomeContent`, `LightWalletLabels` |
| Wallets | `WalletOption`, `CustomWallet`, `WalletEntry`, `BuiltInWalletId`, `InjectedProvider`, `InAppBrowser` |
| Theme | `LightWalletTheme`, `LightWalletThemeColors`, `ThemeMode` |
| Button and QR code | `ConnectButtonProps`, `ConnectButtonCustomProps`, `ConnectButtonState`, `QrCodeProps` |
| Hooks | `WalletAccountState`, `WalletBalanceState`, `WalletNetworkState`, `WalletThemeState`, `LightWalletContextValue`, `WalletModalView` |

---

Previous: [Hooks](hooks.md) · [All docs](../README.md) · Next: [Develop and release](../development.md)
