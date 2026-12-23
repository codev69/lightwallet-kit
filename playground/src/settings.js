export const WALLET_NAMES = {
  metamask: 'MetaMask',
  trust: 'Trust Wallet',
  tokenpocket: 'TokenPocket',
  binance: 'Binance Wallet',
  okx: 'OKX Wallet',
  coinbase: 'Coinbase Wallet',
}

export const DEFAULTS = {
  mode: 'dark',
  shared: {},
  dark: {},
  light: {},
  radius: 32,
  buttonRadius: 999,
  width: 372,
  fontSize: 16,
  fontFamily: '',
  appName: '',
  showWelcome: true,
  showQrCode: true,
  showBalance: true,
  showOtherWallets: true,
  showThemeToggle: false,
  wallets: ['metamask', 'trust', 'tokenpocket', 'binance'],
  button: { size: 'md', showBalance: false, label: '' },
}

export const PRESET_COLORS = {
  dark: {
    accent: '#3a6df0',
    background: '#17181c',
    foreground: '#ffffff',
    muted: '#a2a3a4',
    surface: '#232427',
    border: '#2c2d30',
    danger: '#ff5a6e',
    success: '#2fce8f',
  },
  light: {
    accent: '#3569f0',
    background: '#ffffff',
    foreground: '#14161b',
    muted: '#696a6d',
    surface: '#f4f5f5',
    border: '#eaeaeb',
    danger: '#d92c46',
    success: '#0b7d53',
  },
}

const THEME_VALUES = ['radius', 'buttonRadius', 'width', 'fontSize', 'fontFamily']

export function toTheme(settings) {
  const theme = { mode: settings.mode, ...settings.shared }
  for (const scheme of ['dark', 'light']) {
    if (Object.keys(settings[scheme]).length > 0) theme[scheme] = settings[scheme]
  }
  for (const name of THEME_VALUES) {
    if (settings[name] !== DEFAULTS[name]) theme[name] = settings[name]
  }
  return theme
}

function print(value, indent = 0) {
  const pad = ' '.repeat(indent)
  if (Array.isArray(value)) return `[${value.map((item) => print(item, indent)).join(', ')}]`
  if (value && typeof value === 'object') {
    const rows = Object.entries(value).map(([key, item]) => `${pad}  ${key}: ${print(item, indent + 2)},`)
    return `{\n${rows.join('\n')}\n${pad}}`
  }
  return typeof value === 'string' ? `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'` : String(value)
}

const attribute = (name, value) => (/["\\]/.test(value) ? `${name}={${print(value)}}` : `${name}="${value}"`)

export function toSnippet(settings, language) {
  const isTyped = language === 'tsx'
  const isDefaultList = settings.wallets.join() === DEFAULTS.wallets.join()
  const { size, showBalance, label } = settings.button
  const { mode, ...details } = toTheme(settings)
  const isDefaultMode = mode === DEFAULTS.mode
  const hasDetails = Object.keys(details).length > 0

  const props = ['chains={[polygon]}']
  if (hasDetails) props.push('theme={theme}')
  else if (!isDefaultMode) props.push(`theme="${mode}"`)
  if (!isDefaultList) props.push('wallets={wallets}')
  if (settings.appName) props.push(attribute('appName', settings.appName))
  if (settings.showWelcome !== true) props.push(settings.showWelcome ? 'showWelcome="always"' : 'showWelcome={false}')
  for (const name of ['showQrCode', 'showBalance', 'showOtherWallets']) {
    if (!settings[name]) props.push(`${name}={false}`)
  }
  if (settings.showThemeToggle) props.push('showThemeToggle')

  const button = ['<ConnectButton']
  if (size !== DEFAULTS.button.size) button.push(`size="${size}"`)
  if (showBalance) button.push('showBalance')
  if (label) button.push(attribute('label', label))

  const imports = ['ConnectButton', 'LightWalletProvider']
  if (isTyped && hasDetails) imports.push('type LightWalletTheme')
  if (isTyped && !isDefaultList) imports.push('type WalletOption')
  const lines = [
    `import { ${imports.join(', ')} } from 'lightwallet-kit'`,
    "import 'lightwallet-kit/styles.css'",
    "import { polygon } from 'viem/chains'",
    '',
  ]
  if (hasDetails) {
    const theme = isDefaultMode ? details : { mode, ...details }
    lines.push(`const theme${isTyped ? ': LightWalletTheme' : ''} = ${print(theme)}`, '')
  }
  if (!isDefaultList) lines.push(`const wallets${isTyped ? ': WalletOption[]' : ''} = ${print(settings.wallets)}`, '')
  lines.push(
    'export default function App() {',
    '  return (',
    ...(props.length === 1
      ? [`    <LightWalletProvider ${props[0]}>`]
      : ['    <LightWalletProvider', ...props.map((prop) => `      ${prop}`), '    >']),
    `      ${button.join(' ')} />`,
    '    </LightWalletProvider>',
    '  )',
    '}',
  )
  return lines.join('\n')
}
