# Before you go live

- [ ] Your own RPC URLs are set in [`rpcUrls`](networks-and-rpc.md), and keys are restricted to your domain
- [ ] `appName` and `appLogo` are yours
- [ ] The site runs on `https`
- [ ] Connect, reload the page, and disconnect with each wallet you list
- [ ] Decline a connection and a transaction. The dApp shows a message and can try again
- [ ] Switch the wallet to a network you do not support. The dApp offers to switch back
- [ ] On a phone, open the site in the normal browser, tap a wallet, and connect inside the wallet app
- [ ] On a computer, scan the QR code with a phone
- [ ] If you use a [Content Security Policy](security-and-privacy.md#content-security-policy), the browser console shows no blocked requests

Preview pages that ask for a login at your hosting provider do not open inside a wallet app. Turn that protection off for the test, or test on the live site.

---

Previous: [Security and privacy](security-and-privacy.md) · [All docs](../README.md) · Next: [Problems and fixes](troubleshooting.md)
