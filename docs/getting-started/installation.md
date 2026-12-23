# Installation

| Package | Version |
| --- | --- |
| `react`, `react-dom` | 18 or newer |
| `wagmi` | 2 |
| `viem` | 2 |
| `@tanstack/react-query` | 5 |

Keep the `@2` and `@5` in the command, because newer major versions are not supported.

```bash
npm install lightwallet-kit wagmi@2 viem@2 @tanstack/react-query@5
```

```bash
pnpm add lightwallet-kit wagmi@2 viem@2 @tanstack/react-query@5
```

```bash
yarn add lightwallet-kit wagmi@2 viem@2 @tanstack/react-query@5
```

## From GitHub

Put the repository and a version tag in place of the package name:

```bash
pnpm add github:codev69/lightwallet-kit#v0.1.2 wagmi@2 viem@2 @tanstack/react-query@5
```

```bash
npm install github:codev69/lightwallet-kit#v0.1.2 wagmi@2 viem@2 @tanstack/react-query@5 --allow-git=root
```

npm 12 and newer block GitHub packages unless you allow them. To avoid typing the flag on every install, add a file named `.npmrc` next to your `package.json` with this line:

```ini
allow-git=root
```

To update later, install again with the newer tag.

## Set up your dApp

Three steps in every framework: wrap the app in `LightWalletProvider`, import the stylesheet, and render `ConnectButton`. Import the stylesheet after your own global CSS.

List the networks you support in `chains`. The first one is the default. `viem/chains` has every common EVM network.

Then follow the guide for your framework:

- [Next.js App Router](nextjs-app-router.md)
- [Next.js Pages Router](nextjs-pages-router.md)
- [React with Vite](react-vite.md)
- [A dApp that already uses wagmi](existing-wagmi-app.md)

---

[All docs](../README.md) · Next: [Next.js App Router](nextjs-app-router.md)
