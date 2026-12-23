# Text and languages

`labels` replaces any text. Everything you leave out stays in English:

```jsx
<LightWalletProvider
  chains={[polygon]}
  labels={{
    connectWallet: 'Conectar billetera',
    continueIn: 'Continúa en {wallet}',
    disconnect: 'Desconectar',
  }}
>
```

Keep the parts in braces, they are filled in. In TypeScript, use `Partial<LightWalletLabels>`. `LABELS` exports the English texts.

For several languages, pick the texts with your own language setting:

```jsx
const labels = {
  es: { connectWallet: 'Conectar billetera', disconnect: 'Desconectar' },
  de: { connectWallet: 'Wallet verbinden', disconnect: 'Trennen' },
}

<LightWalletProvider chains={[polygon]} labels={labels[language]}>
```

The texts of the welcome screen can also be set with [`welcome`](welcome-screen.md).

## All texts

**Button**

| Name | English text |
| --- | --- |
| `connectWallet` | Connect Wallet |
| `wrongNetwork` | Wrong network |

**Modal header**

| Name | English text |
| --- | --- |
| `back` | Back |
| `close` | Close |
| `help` | How to connect |
| `useLightMode` | Use light mode |
| `useDarkMode` | Use dark mode |

**Tags in lists**

| Name | English text |
| --- | --- |
| `installed` | Installed |
| `recent` | Recent |
| `connected` | Connected |
| `testnet` | Testnet |
| `get` | Get |
| `getNamed` | Get {wallet} |

**Welcome screen**

| Name | English text |
| --- | --- |
| `welcome` | Welcome |
| `welcomeTo` | Welcome to {app} |
| `welcomeText` | Let’s connect your wallet. |
| `stepGet` | Get a wallet |
| `stepChoose` | Choose it |
| `stepApprove` | Approve |
| `getStarted` | Get started |
| `chooseWallet` | Choose a wallet |
| `noWalletYet` | I don’t have a wallet |

**Wallet list**

| Name | English text |
| --- | --- |
| `noWalletQuestion` | Don’t have a wallet? |
| `getWallet` | Get a wallet |
| `usePhone` | Use your phone |
| `qrCode` | QR code |

**QR code**

| Name | English text |
| --- | --- |
| `scanTitle` | Scan with phone |
| `scanWithCamera` | Point your phone camera at the code. This page opens in {wallet}. |
| `scanWithWallet` | Open {wallet} on your phone and scan the code with its scanner. |
| `scanToConnect` | Scan the code with your wallet app to connect. |

**Open in a wallet app**

| Name | English text |
| --- | --- |
| `openText` | Choose your wallet. This page opens inside its app. |
| `opening` | Opening… |
| `openFailed` | Nothing happened? {wallet} may not be installed. |
| `openHelp` | Wallet not listed? Paste the link in your wallet’s browser. |
| `copyLink` | Copy link |
| `linkCopied` | Link copied |
| `openWalletApp` | Open wallet app |

**Inside a chat or social app**

| Name | English text |
| --- | --- |
| `leaveTitle` | Open this page in your browser |
| `leaveText` | Wallet apps cannot be opened from inside this app. |
| `openBrowser` | Open browser |
| `leaveHelp` | Nothing happened? Tap ⋯ or ⋮ and choose “Open in browser”, or paste the link in Chrome or Safari. |
| `leaveManually` | Tap ⋯ or ⋮ and choose “Open in browser”, or paste the link in Chrome or Safari. |
| `showWallets` | Show wallets anyway |

**Get a wallet**

| Name | English text |
| --- | --- |
| `getTitle` | Get a Wallet |
| `getText` | Install a wallet, then come back and reload this page. |
| `noWalletFound` | No wallet found |
| `noWalletFoundText` | Install a browser wallet, then reload this page. |

**Connecting**

| Name | English text |
| --- | --- |
| `continueIn` | Continue in {wallet} |
| `approveConnection` | Approve the connection in your wallet. |
| `approveSwitch` | Approve the network change in your wallet. |
| `declined` | Connection declined |
| `declinedText` | You cancelled the request in your wallet. |
| `failed` | Could not connect |
| `tryAgain` | Try again |

**Account**

| Name | English text |
| --- | --- |
| `account` | Account |
| `copyAddress` | Copy address |
| `addressCopied` | Copied |
| `explorer` | Explorer |
| `balanceLoading` | Loading balance… |
| `balanceError` | Balance unavailable |
| `refreshBalance` | Refresh balance |
| `disconnect` | Disconnect |
| `wrongNetworkText` | Switch to {network} to continue. |
| `unsupportedNetworkText` | This app does not support your current network. |
| `switchTo` | Switch to {network} |
| `chooseNetwork` | Choose a network |
| `checkWallet` | Check your wallet… |

**Networks**

| Name | English text |
| --- | --- |
| `networks` | Networks |
| `networksText` | Networks this app supports |

**Errors**

| Name | English text |
| --- | --- |
| `errorCancelled` | Request cancelled |
| `errorPending` | Open your wallet, a request is waiting |
| `errorNotFound` | Wallet not found. Unlock it and try again. |
| `errorUnknown` | Something went wrong |
| `errorCopy` | Could not copy. Copy it manually. |

---

Previous: [Theme](theme.md) · [All docs](../README.md) · Next: [Networks and RPC](networks-and-rpc.md)
