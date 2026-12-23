# Welcome screen

New visitors first see a short welcome with three steps: get a wallet, choose it, approve. It shows once per browser, and the **?** button brings it back.

```jsx
<LightWalletProvider
  chains={[polygon]}
  appName="Polaris"
  appLogo="/logo.svg"
  welcome={{
    title: 'Welcome aboard',
    text: 'Connect a wallet to start trading.',
    steps: [{ title: 'Install a wallet' }, { title: 'Connect' }, { title: 'Trade' }],
  }}
>
```

All of these are optional. Up to three short steps stand side by side. A step can also have a `text`, and then the steps become a list. `showWelcome={false}` turns the screen off, and `showWelcome="always"` shows it every time. To open it from your own button, call `open('guide')`.

---

Previous: [Phones and the QR code](phones-and-qr-code.md) · [All docs](../README.md) · Next: [Theme](theme.md)
