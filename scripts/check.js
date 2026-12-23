import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { createElement as h } from 'react'
import { renderToString } from 'react-dom/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider } from 'wagmi'
import { base, bsc, mainnet, polygon } from 'viem/chains'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = (file) => readFileSync(`${root}${file}`, 'utf8')
let failed = 0

function section(label, run) {
  const problems = []
  const equal = (actual, expected, name) => {
    if (actual !== expected) problems.push(`${name}: got ${actual}, want ${expected}`)
  }
  const ok = (value, name) => {
    if (!value) problems.push(name)
  }
  try {
    run({ equal, ok })
  } catch (error) {
    problems.push(error.stack)
  }
  failed += problems.length
  console.log(problems.length ? `  FAIL ${label}\n       ${problems.join('\n       ')}` : `  ok   ${label}`)
}

console.log('lightwallet-kit check (dist/)\n')
if (!existsSync(`${root}dist/index.js`)) {
  console.log('  dist/ is missing: run `pnpm bundle` first.')
  process.exit(1)
}

const kit = await import('lightwallet-kit')
const configEntry = await import('lightwallet-kit/config')
const cjs = createRequire(import.meta.url)('lightwallet-kit')

const EXPORTS = [
  'LightWalletProvider', 'ConnectButton', 'ConnectButtonCustom', 'QrCode', 'createWalletConfig', 'PUBLIC_RPC_URLS', 'SESSION_COOKIE',
  'useLightWallet', 'useWalletModal', 'useWalletAccount', 'useWalletBalance', 'useWalletNetwork', 'useWalletTheme',
  'WALLETS', 'DEFAULT_WALLETS', 'resolveWallets', 'detectInjectedWallet', 'walletByRdns', 'orderInstalled',
  'detectInAppBrowser', 'detectMobile', 'externalBrowserLink', 'errorMessage', 'copyText', 'formatBalance', 'shortAddress', 'avatarStyle',
  'WALLET_ICONS', 'CHAIN_ICONS', 'LABELS',
]

section(`${EXPORTS.length} exports in ESM and CommonJS, and every file the package points to`, ({ equal, ok }) => {
  equal(Object.keys(kit).sort().join(), [...EXPORTS].sort().join(), 'ESM exports')
  for (const name of EXPORTS) ok(cjs[name] !== undefined, `CommonJS export ${name} missing`)
  ok(typeof configEntry.createWalletConfig === 'function', 'lightwallet-kit/config')
  ok(typeof kit.ConnectButton.Custom === 'function', 'ConnectButton.Custom')
  const paths = (value) => (typeof value === 'string' ? [value] : Object.values(value).flatMap(paths))
  for (const file of paths(JSON.parse(read('package.json')).exports)) ok(existsSync(root + file), `${file} missing`)
})

section('"use client" is only in the client entry, and the config entry has no React or icons', ({ ok }) => {
  for (const file of ['client.js', 'client.cjs']) {
    ok(/^("use strict";)?"use client"/.test(read(`dist/${file}`)), `${file} must start with "use client"`)
  }
  for (const file of ['index.js', 'index.cjs', 'config.js', 'config.cjs']) {
    ok(!read(`dist/${file}`).includes('use client'), `${file} must not contain "use client"`)
  }
  ok(!/from"react|data:image/.test(read('dist/config.js')), 'config.js must stay free of React and icons')
})

section('stylesheet covers dark, light and auto', ({ equal }) => {
  const css = read('dist/styles.css')
  for (const name of ['accent', 'accent-fg', 'bg', 'fg', 'muted', 'surface', 'border', 'danger', 'success', 'overlay']) {
    equal(css.split(`var(--lwk-dark-${name},`).length - 1, 1, `dark ${name}`)
    equal(css.split(`var(--lwk-light-${name},`).length - 1, 2, `light and auto ${name}`)
  }
})

section('icons are SVG only', ({ ok }) => {
  for (const [name, icon] of Object.entries({ ...kit.WALLET_ICONS, ...kit.CHAIN_ICONS })) {
    ok(icon.startsWith('data:image/svg+xml'), `${name} is not an SVG`)
  }
  for (const folder of ['wallets', 'chains', 'ui']) {
    for (const file of readdirSync(`${root}src/icons/${folder}`)) ok(file.endsWith('.svg'), `${folder}/${file}`)
  }
})

section('error messages', ({ equal }) => {
  const message = kit.errorMessage
  equal(message({ shortMessage: 'x', cause: { code: 4001 } }), 'Request cancelled', 'nested 4001')
  equal(message({ cause: { cause: { code: -32002 } } }), 'Open your wallet, a request is waiting', '-32002')
  equal(message({ name: 'ProviderNotFoundError' }), kit.LABELS.errorNotFound, 'no provider')
  equal(message({ shortMessage: 'Boom' }), 'Boom', 'shortMessage')
  equal(message({ code: 4001 }, { ...kit.LABELS, errorCancelled: 'Abgebrochen' }), 'Abgebrochen', 'own labels')
})

section('deep links keep the full address, including ?ref=', ({ equal, ok }) => {
  const url = 'https://app.example.com/join?ref=ABC123'
  const encoded = encodeURIComponent(url)
  const { binance, coinbase, metamask, okx, tokenpocket, trust } = kit.WALLETS
  equal(metamask.deepLink(url, 137), 'https://link.metamask.io/dapp/app.example.com/join?ref=ABC123', 'metamask')
  equal(trust.deepLink(url, 137), `https://link.trustwallet.com/open_url?coin_id=966&url=${encoded}`, 'trust Polygon')
  ok(trust.deepLink(url, 56).includes('coin_id=20000714'), 'trust BNB Smart Chain')
  ok(trust.deepLink(url, 42161).includes('coin_id=60'), 'trust other chains')
  equal(JSON.parse(decodeURIComponent(tokenpocket.deepLink(url, 1).split('params=')[1])).url, url, 'tokenpocket')
  equal(coinbase.deepLink(url, 1), `https://go.cb-w.com/dapp?cb_url=${encoded}`, 'coinbase')
  const okxLink = new URL(okx.deepLink(url, 1)).searchParams.get('deeplink')
  equal(new URLSearchParams(okxLink.split('?')[1]).get('dappUrl'), url, 'okx')
  const appLink = Buffer.from(binance.deepLink(url, 56).split('_dp=')[1], 'base64').toString()
  const query = new URLSearchParams(appLink.split('?')[1])
  equal(Buffer.from(query.get('startPagePath'), 'base64').toString(), '/pages/browser/index', 'binance page')
  equal(Buffer.from(query.get('startPageQuery'), 'base64').toString(), `url=${url}&defaultChainId=56`, 'binance query')
})

section('browsers inside other apps, and the way out of each', ({ equal, ok }) => {
  const url = 'https://app.example.com/join?ref=4#/plan'
  const encoded = encodeURIComponent(url)
  const android = 'Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36'
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'
  const intent = `intent://app.example.com/join?ref=4#/plan#Intent;scheme=https;action=android.intent.action.VIEW;S.browser_fallback_url=${encoded};end`
  const safari = 'x-safari-https://app.example.com/join?ref=4#/plan'
  const line = 'https://app.example.com/join?ref=4&openExternalBrowser=1#/plan'
  const kakao = `kakaotalk://web/openExternal?url=${encoded}`
  const cases = [
    ['LINE', 'Line/15.20.0/IAB', line, line],
    ['KakaoTalk', 'KAKAOTALK/11.0', kakao, kakao],
    ['Facebook', '[FBAN/FBIOS;FBAV/555.0;FB_IAB/FB4A]', intent, null],
    ['Instagram', 'Instagram 417.0', intent, `instagram://extbrowser/?url=${encoded}`],
    ['Threads', 'Barcelona 400.0', intent, `barcelona://extbrowser/?url=${encoded}`],
    ['TikTok', 'musical_ly_40 BytedanceWebview/1', intent, safari],
    ['X', 'Twitter for iPhone/12', intent, null],
    ['Snapchat', 'Snapchat/13.0', intent, null],
    ['WeChat', 'MicroMessenger/8.0', null, null],
    ['LinkedIn', '[LinkedInApp]/9', intent, safari],
    ['Telegram', 'Telegram/12', intent, safari],
  ]
  for (const [name, token, onAndroid, onIphone] of cases) {
    for (const [system, base, want] of [['Android', android, onAndroid], ['iPhone', iphone, onIphone]]) {
      equal(kit.detectInAppBrowser(`${base} ${token}`), 'known', `${name} on ${system}`)
      equal(kit.externalBrowserLink(url, `${base} ${token}`), want, `${name} link on ${system}`)
    }
  }
  equal(kit.detectInAppBrowser(android), 'unknown', 'other Android app')
  equal(kit.detectInAppBrowser(iphone), 'unknown', 'other iPhone app')
  equal(kit.externalBrowserLink(line, `${android} Line/15.20.0`), null, 'LINE stays inside after one try')
  const browsers = {
    Chrome: android.replace('; wv', '').replace('Version/4.0 ', ''),
    Safari: iphone.replace('Mobile/15E148', 'Version/18.0 Mobile/15E148 Safari/604.1'),
    'Chrome on iPhone': iphone.replace('Mobile/15E148', 'CriOS/143.0 Mobile/15E148 Safari/604.1'),
    'Samsung Internet': android.replace('; wv', '').replace('Version/4.0', 'SamsungBrowser/28.0'),
    'desktop Chrome': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36',
  }
  for (const [name, ua] of Object.entries(browsers)) ok(kit.detectInAppBrowser(ua) === null, `${name} is a normal browser`)
})

section('custom wallets', ({ equal, ok }) => {
  const [mine, renamed, metamask] = kit.resolveWallets([
    { name: 'My Wallet', deepLink: 'my://open?url={url}&c={chainId}&h={urlWithoutProtocol}', isInjected: 'isMyWallet', rdns: 'com.mine' },
    { id: 'okx', name: 'OKX' },
    'metamask',
  ])
  equal(mine.id, 'my-wallet', 'id from the name')
  equal(mine.deepLink('https://a.b/?x=1', 5), 'my://open?url=https%3A%2F%2Fa.b%2F%3Fx%3D1&c=5&h=a.b/?x=1', 'template')
  equal(kit.walletByRdns('com.mine', [mine])?.name, 'My Wallet', 'rdns')
  equal(kit.detectInjectedWallet({ isMyWallet: true, isMetaMask: true }, [mine])?.name, 'My Wallet', 'flag wins over MetaMask')
  ok(renamed.name === 'OKX' && renamed.icon === kit.WALLET_ICONS.okx && renamed.deepLink, 'built-in with changes')
  equal(metamask.name, 'MetaMask', 'built-in by id')
  const config = kit.createWalletConfig({ chains: [polygon], wallets: [{ name: 'My Wallet', provider: 'myWallet.ethereum' }] })
  equal(config.connectors.map(({ id }) => id).join(), 'injected,my-wallet', 'connector for a window provider')
})

section('wallet detection and order', ({ equal }) => {
  const detect = (provider) => kit.detectInjectedWallet(provider)?.id
  equal(detect({ isTokenPocket: true, isMetaMask: true }), 'tokenpocket', 'tokenpocket')
  equal(detect({ isBinance: true, isMetaMask: true }), 'binance', 'binance')
  equal(detect({ isTrust: true, isMetaMask: true }), 'trust', 'trust')
  equal(detect({ isOkxWallet: true }), 'okx', 'okx')
  equal(detect({ isCoinbaseWallet: true }), 'coinbase', 'coinbase')
  equal(detect({ isMetaMask: true }), 'metamask', 'metamask')
  equal(detect({}), 'browser', 'unknown wallet')
  equal(kit.detectInjectedWallet(undefined), null, 'no wallet')
  const list = kit.resolveWallets(['binance', 'metamask', { name: 'Mine', rdns: ['com.mine'] }])
  const installed = ['io.rabby', 'io.metamask', 'com.mine', 'com.binance.wallet'].map((rdns) => ({
    rdns,
    wallet: kit.walletByRdns(rdns, list),
  }))
  const order = (showOthers) => kit.orderInstalled(installed, list, showOthers).map(({ rdns }) => rdns).join()
  equal(order(true), 'com.binance.wallet,io.metamask,com.mine,io.rabby', 'order')
  equal(order(false), 'com.binance.wallet,io.metamask,com.mine', 'without other wallets')
})

section('public endpoints, fallback and polling', ({ equal, ok }) => {
  for (const urls of Object.values(kit.PUBLIC_RPC_URLS)) ok(urls.every((url) => url.startsWith('https://')), `${urls}`)
  const config = kit.createWalletConfig({
    chains: [polygon, bsc, base],
    rpcUrls: { [bsc.id]: 'https://rpc.example.com' },
  })
  const client = (chainId) => config.getClient({ chainId })
  equal(client(polygon.id).pollingInterval, 5000, 'polling interval')
  equal(client(polygon.id).transport.type, 'fallback', 'two public endpoints')
  equal(client(polygon.id).transport.transports[0].value.url, kit.PUBLIC_RPC_URLS[polygon.id][0], 'first public endpoint')
  equal(client(bsc.id).transport.url, 'https://rpc.example.com', 'own endpoint')
  ok(client(polygon.id).batch?.multicall, 'contract reads are batched')
})

section('QR code', ({ equal }) => {
  const svg = (value) => renderToString(h(kit.QrCode, { value }))
  const hash = createHash('sha256').update(svg('https://app.example.com/join?ref=ABC123')).digest('hex').slice(0, 16)
  equal(hash, '01bb163667d68e39', 'known code')
  equal(svg('x'.repeat(2331)).length > 1000, true, 'longest text')
  equal(svg('x'.repeat(2332)), '', 'too long')
})

function Probe() {
  const { mode, resolvedMode } = kit.useWalletTheme()
  const { chains } = kit.useLightWallet()
  return h('i', null, `${mode}/${resolvedMode}/${chains.length}`)
}

const page = () => [
  h(Probe, { key: 'probe' }),
  h(kit.ConnectButton, { key: 'button', size: 'lg', showBalance: true }),
  h(kit.ConnectButton.Custom, { key: 'custom', children: ({ isConnected }) => h('b', null, `connected:${isConnected}`) }),
]
const theme = { accent: '#F5C542', light: { accent: '#0A7' }, radius: 30, fontSize: 18, mode: 'auto' }

section('server rendering with one component', ({ equal, ok }) => {
  const html = renderToString(h(kit.LightWalletProvider, { chains: [polygon, bsc, mainnet], theme, session: null }, page()))
  ok(html.includes('Connect Wallet'), 'button label')
  ok(html.includes('--lwk-dark-accent:#F5C542') && html.includes('--lwk-light-accent:#0A7'), 'theme colors')
  ok(html.includes('--lwk-dark-accent-fg:#0b0d12'), 'readable text on the accent color')
  ok(html.includes('--lwk-font-size:18px'), 'font size')
  ok(html.includes('auto/dark/3') && html.includes('connected:false'), 'hooks')
  ok(!html.includes('lwk-overlay'), 'the modal must not render on the server')
  const address = '0x1111111111111111111111111111111111111111'
  const connection = { accounts: [address], chainId: polygon.id, connector: { id: 'injected', name: 'Injected', type: 'injected', uid: 'a' } }
  const state = { chainId: polygon.id, current: 'a', connections: { __type: 'Map', value: [['a', connection]] } }
  const render = (session) => renderToString(h(kit.LightWalletProvider, { chains: [polygon], session }, page()))
  ok(render(JSON.stringify({ state, version: 2 })).includes('0x1111…1111'), 'address restored from the session cookie')
  equal(render('broken').includes('Connect Wallet'), true, 'broken cookie')
})

section('server rendering inside your own wagmi setup, and the error without one', ({ ok }) => {
  const config = kit.createWalletConfig({ chains: [polygon, bsc], ssr: true })
  const html = renderToString(
    h(WagmiProvider, { config },
      h(QueryClientProvider, { client: new QueryClient() },
        h(kit.LightWalletProvider, { labels: { connectWallet: 'Sign in' } }, page()))),
  )
  ok(html.includes('Sign in') && html.includes('dark/dark/2'), 'uses the outer config')
  let message = ''
  try {
    renderToString(h(kit.LightWalletProvider, null, page()))
  } catch (error) {
    message = error.message
  }
  ok(message.includes('pass `chains`'), `error text: ${message}`)
})

section('no email address, local path or PNG in the repository', ({ ok }) => {
  let files
  try {
    const list = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
    files = list.split('\n').filter((file) => file && existsSync(root + file))
  } catch {
    files = readdirSync(`${root}dist`).map((file) => `dist/${file}`)
  }
  for (const file of files) {
    ok(!/\.(png|jpe?g|gif|webp|tgz|env)$/i.test(file), `${file} should not be in the repository`)
    if (file === 'pnpm-lock.yaml') continue
    const text = read(file)
    ok(!/[\w.+-]+@[\w-]+\.(?!git\b)[a-z]{2,}/i.test(text), `email address in ${file}`)
    ok(!/[a-z]:[\\/]+users[\\/]|\/(?:home|Users)\/[\w.-]+\//i.test(text), `local path in ${file}`)
    ok(!/data:image\/(?:png|jpe?g|gif|webp)/.test(text), `bitmap image in ${file}`)
  }
})

console.log(failed ? `\n${failed} problem(s)` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
