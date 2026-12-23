# Theme

```jsx
<LightWalletProvider
  chains={[polygon]}
  showThemeToggle
  theme={{
    mode: 'auto',
    accent: '#8b5cf6',
    dark: { background: '#14101f' },
    light: { background: '#ffffff' },
    fontFamily: 'Inter, sans-serif',
    fontSize: 16,
    radius: 24,
    buttonRadius: 12,
    width: 380,
  }}
>
```

`theme="light"` is enough if you only want the mode. In TypeScript, use the `LightWalletTheme` type.

| Value | What it changes | Default |
| --- | --- | --- |
| `mode` | `dark`, `light`, or `auto` to follow the system | `dark` |
| `accent` | Main button, links and loader | Blue |
| `accentForeground` | Text on the accent color | Picked for contrast |
| `background`, `foreground` | Modal background and text | |
| `muted` | Secondary text | |
| `surface`, `border` | Rows and lines | |
| `danger`, `success` | Errors and status tags | |
| `overlay` | Color behind the modal | |
| `dark`, `light` | Any of the colors above, for one mode only | |
| `fontFamily` | Font | Inter, then the system font |
| `fontSize` | Base size. All text scales with it | `16` |
| `radius` | Modal corners. Rows follow | `32` |
| `buttonRadius` | Connect button corners | `999` |
| `width` | Modal width on larger screens | `372` |
| `zIndex` | Layer of the modal | `2147483100` |

Numbers are pixels. Strings such as `'1.5rem'` work too.

`showThemeToggle` adds a dark and light switch to the modal. To switch from your own code, use [`useWalletTheme`](../reference/hooks.md#usewallettheme).

## With CSS

Every value is also a CSS variable, so you can reuse your own design tokens:

```css
.lwk-theme {
  --lwk-accent: var(--brand);
  --lwk-bg: var(--card);
  --lwk-fg: var(--text);
  --lwk-radius: 20px;
}
```

The names are `--lwk-accent`, `--lwk-accent-fg`, `--lwk-bg`, `--lwk-fg`, `--lwk-muted`, `--lwk-surface`, `--lwk-border`, `--lwk-danger`, `--lwk-success`, `--lwk-overlay`, `--lwk-font`, `--lwk-font-size`, `--lwk-radius`, `--lwk-button-radius`, `--lwk-width` and `--lwk-z`.

## Match your site

If your site has its own dark and light switch, pass its mode and leave out `showThemeToggle`:

```jsx
<LightWalletProvider chains={[polygon]} theme={{ mode: siteMode, accent: '#8b5cf6' }}>
```

To go the other way and let the modal's switch change your site, render this inside the provider:

```jsx
'use client'

import { useEffect } from 'react'
import { useWalletTheme } from 'lightwallet-kit'

export function SiteTheme() {
  const { resolvedMode } = useWalletTheme()
  useEffect(() => {
    document.documentElement.dataset.theme = resolvedMode
  }, [resolvedMode])
  return null
}
```

A mode picked with the switch lasts until the page is reloaded. To keep it, save it in your own code and pass it back as `mode`.

---

Previous: [Welcome screen](welcome-screen.md) · [All docs](../README.md) · Next: [Text and languages](text-and-languages.md)
