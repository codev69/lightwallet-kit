# Problems and fixes

| Problem | Fix |
| --- | --- |
| The modal has no styling | Import `lightwallet-kit/styles.css` |
| The connect button has no background | Import the stylesheet after your global CSS |
| "wrap your app in \<LightWalletProvider\>" | The component is outside the provider |
| "pass \`chains\` to \<LightWalletProvider\>" | Add `chains`, or render it inside your `WagmiProvider` |
| Your own wallet is not in the list | Installed wallets need `rdns` or `provider`. Phones need `deepLink` |
| "Pass … to createWalletConfig({ wallets })" in the console | You use your own wagmi config, and a wallet has a `provider` field. Create the config with [`createWalletConfig`](advanced-setup.md#your-own-wagmi-config) and the same `wallets` |
| "Unknown wallet" in the console | The id is not built in, or your own wallet has no `name` |
| "defaultChainId … is not one of your chains" in the console | Add that network to `chains`, or change `defaultChainId` |
| "`useConfig` must be used within `WagmiProvider`" | The component is outside the provider, or two versions of wagmi are installed. Check with `npm ls wagmi` |
| A change to `chains` or `rpcUrls` does nothing | Reload the page. They are read once |
| Contract reads fail or are slow | A public endpoint may be busy. Set [your own](networks-and-rpc.md) |
| Contract reads use the wrong network | Pass `chainId` to the wagmi hook |
| On a phone, a wallet link opens the wallet's website and not the app | The page is open inside a chat or social app. Update the package, and see [Links shared in chat apps](phones-and-qr-code.md#links-shared-in-chat-apps) |
| The QR code is missing | It shows on computers only, and needs a wallet with a `deepLink` |
| The phone does not open the page from the QR code | Phones cannot open `localhost`, see [Phones and the QR code](phones-and-qr-code.md) |
| Next.js reports a hydration mismatch with your own config | Set `ssr: true` in the config |
| TypeScript cannot find `lightwallet-kit/config` | Set `"moduleResolution": "bundler"` in `tsconfig.json` |
| npm stops with `ERESOLVE` | Install `wagmi@2`, `viem@2` and `@tanstack/react-query@5` |
| Icons are missing and your site has a Content Security Policy | Add `data:` to `img-src`, see [Content Security Policy](security-and-privacy.md#content-security-policy) |
| npm stops with `EALLOWGIT` | Add `--allow-git=root`, see [From GitHub](../getting-started/installation.md#from-github) |
| "Functions cannot be passed directly to Client Components" in Next.js | Set `chains` in `providers.jsx`, which starts with `'use client'` |

---

Previous: [Before you go live](going-live.md) · [All docs](../README.md) · Next: [All options](../reference/options.md)
