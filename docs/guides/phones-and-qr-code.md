# Phones and the QR code

| Visitor | What the modal shows |
| --- | --- |
| Phone browser | Links that open your page inside a wallet app |
| Browser inside a chat or social app, such as LINE, Facebook, Instagram or Telegram | A request to open the page in the phone's own browser |
| Browser inside a wallet app | Connects right away when there is only one wallet |
| Computer with a wallet extension | Installed wallets, and "Use your phone" |
| Computer without a wallet | The QR code |

The links and the QR code open the page the visitor is on, with everything in its address, so `?ref=` codes keep working. The modal opens by itself there. For that, the link carries `lwk=connect`, which is removed from the address right away.

## Links shared in chat apps

Chat and social apps open links in a browser of their own, which does not pass wallet links on to the wallet app. The visitor would land on the wallet's website, even with the wallet installed. There the modal asks them to open your page in their own browser first, and it opens again by itself in that browser.

| App | Android | iPhone |
| --- | --- | --- |
| LINE, KakaoTalk, Instagram, Threads, TikTok, Telegram, LinkedIn | Button | Button |
| Facebook, Messenger, X, Snapchat | Button | Menu of the app, or copy the link |
| WeChat | Menu of the app, or copy the link | Menu of the app, or copy the link |
| Any other app | Button | Button |

An app can block the button at any time, so the text about the menu and "Copy link" are always there. In an app the modal does not know, the visitor can also go on to the wallets.

For links you share in LINE, add `openExternalBrowser=1` and LINE opens them in the phone's browser right away:

```
https://app.example.com/join?ref=ABC123&openExternalBrowser=1
```

## The QR code

**The QR code opens your dApp in the phone wallet, and the visitor continues on the phone.** It does not connect the computer. That needs a pairing service, which usually means an account and a project ID. If you have one, add its wagmi connector as shown in [Other connectors](wallets.md#other-connectors).

To hide the QR code:

```jsx
<LightWalletProvider chains={[polygon]} showQrCode={false}>
```

A phone cannot open `localhost`. To test, start your dev server on your network address (`vite --host`, or `next dev -H 0.0.0.0`) and open that address on the computer. Some wallet apps only open `https` pages, so test those on a deployed preview.

`QrCode` also works on its own, for example `<QrCode value="https://example.com" />`.

---

Previous: [Wallets](wallets.md) · [All docs](../README.md) · Next: [Welcome screen](welcome-screen.md)
