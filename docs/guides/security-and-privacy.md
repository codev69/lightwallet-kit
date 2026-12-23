# Security and privacy

## Content Security Policy

You only need this if your site sends a `Content-Security-Policy` header. Add these to what you have:

| Directive | Add | Why |
| --- | --- | --- |
| `img-src` | `data:` | Icons are part of the package. Add the hosts of your own icons too |
| `connect-src` | Your RPC hosts | Contract reads, and the balance when the wallet does not answer |
| `style-src-attr` | `'unsafe-inline'` | Theme values on buttons that a server renders |

For Polygon with the public endpoints:

```text
img-src 'self' data:; connect-src 'self' https://polygon.drpc.org https://1rpc.io; style-src-attr 'unsafe-inline'
```

`PUBLIC_RPC_URLS` has the endpoints of every network.

## Privacy

The library has no analytics and contacts no server of its own. It talks to the visitor's wallet and, when the wallet does not answer, to your RPC endpoints. QR codes are drawn in the browser.

It stores this in the browser:

| Name | Content | Where |
| --- | --- | --- |
| `wagmi.store` | The wallet session: address, network and wallet | `localStorage`, or a cookie with `session` or `ssr: true` |
| Other names that start with `wagmi.` | The last wallet used, and which wallets are connected or disconnected | The same place |
| `lightwallet-kit.welcome` | Whether the welcome screen was shown | `localStorage` |

---

Previous: [Advanced setup](advanced-setup.md) · [All docs](../README.md) · Next: [Before you go live](going-live.md)
