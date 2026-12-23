# Develop and release

```bash
pnpm install
pnpm dev
```

`pnpm dev` opens the playground. It has simulated wallets for every case, phone and tablet sizes, all options, the matching code, and a counter for RPC requests. The "Your own wallets" scenario uses your real wallets.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Opens the playground and updates while you type |
| `pnpm bundle` | Production build: type check, new `dist/`, and package checks |
| `pnpm clean` | Deletes `dist/`. Run `pnpm bundle` before you commit again |
| `pnpm release` | Builds, then publishes to npm and GitHub |

`pnpm dev --mode dist` opens the playground with the built package.

The build is not named `build` on purpose. With that name, npm would install all development tools for everyone who installs from GitHub.

## Where to change what

| To change | Edit |
| --- | --- |
| Colors, sizes and animations | `src/styles.css` |
| Texts | `src/labels.ts` |
| Wallets and their links | `src/wallets.ts` |
| Icons, one SVG file each | `src/icons/wallets`, `src/icons/chains`, `src/icons/ui`, listed in `src/icons/index.ts` |
| Public RPC endpoints | `src/rpc.ts` |
| A screen of the modal | `src/modal` |
| The steps while connecting | `src/modal/useConnectFlow.ts` |
| Options and types | `src/types.ts` |
| Balance rules | `src/balance.ts` |

To add a built-in wallet, save its icon as `src/icons/wallets/name.svg`, add it to `src/icons/index.ts`, then add an entry to `src/wallets.ts` and its id to `BuiltInWalletId` in `src/types.ts`.

## Release

Do this once: run `npm login`, and check that `git remote -v` shows this repository as `origin`. Without a remote, the release goes to npm only.

For every release:

1. Raise `version` in `package.json` and describe the change in `CHANGELOG.md` under a heading such as `## 0.1.0`.
2. Commit your other changes.
3. Run:

```bash
pnpm release
```

It builds and checks the package, commits `dist/`, `package.json` and `CHANGELOG.md`, adds the version tag, and publishes to npm. It then pushes to GitHub, where a workflow creates the release. If something is missing, it stops and tells you what to do. You can run it again after a failed step.

`dist/` belongs in the repository, so that GitHub installs work without a build.

---

Previous: [Other exports](reference/exports.md) · [All docs](README.md)
