# Phones and the QR code

| Visitor | What the modal shows |
| --- | --- |
| Phone browser | Links that open your page inside a wallet app |
| Browser inside a wallet app | Connects right away when there is only one wallet |
| Computer with a wallet extension | Installed wallets, and "Use your phone" |
| Computer without a wallet | The QR code |

The links and the QR code open the page the visitor is on, with everything in its address, so `?ref=` codes keep working. The modal opens by itself there. For that, the link carries `lwk=connect`, which is removed from the address right away.

**The QR code opens your dApp in the phone wallet, and the visitor continues on the phone.** It does not connect the computer. That needs a pairing service, which usually means an account and a project ID. If you have one, add its wagmi connector as shown in [Other connectors](wallets.md#other-connectors).

To hide the QR code:

```jsx
<LightWalletProvider chains={[polygon]} showQrCode={false}>
```

A phone cannot open `localhost`. To test, start your dev server on your network address (`vite --host`, or `next dev -H 0.0.0.0`) and open that address on the computer. Some wallet apps only open `https` pages, so test those on a deployed preview.

`QrCode` also works on its own, for example `<QrCode value="https://example.com" />`.

---

Previous: [Wallets](wallets.md) · [All docs](../README.md) · Next: [Welcome screen](welcome-screen.md)
