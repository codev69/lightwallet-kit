import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { SCENARIOS, findScenario } from './scenarios.js'
import { DEFAULTS, PRESET_COLORS, toSnippet, WALLET_NAMES } from './settings.js'
import './studio.css'

const ACCENTS = ['#3a6df0', '#8b5cf6', '#e0457b', '#f97316', '#f5c542', '#10b981', '#e5e7eb']
const GROUPS = [...new Set(SCENARIOS.map((item) => item.group))]
const FONTS = {
  Default: '',
  System: 'system-ui, sans-serif',
  Serif: 'Georgia, serif',
  Mono: 'ui-monospace, Consolas, monospace',
}
const DEVICES = {
  desktop: { label: 'Desktop' },
  phone: { label: 'Phone', size: [390, 780], isPhone: true },
  small: { label: 'Small phone', size: [320, 568], isPhone: true },
  landscape: { label: 'Landscape', size: [844, 390], isPhone: true },
  tablet: { label: 'Tablet', size: [768, 900], isPhone: true },
}
const NO_CALLS = { rpc: 0, wallet: 0 }

function Segmented({ label, value, options, onChange }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={String(id)} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
    </div>
  )
}

function Range({ label, value, min = 0, max, onChange }) {
  return (
    <label className="row">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={Math.min(value, max)}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <output>{value}px</output>
    </label>
  )
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="row">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  )
}

function Text({ label, value, placeholder, onChange }) {
  return (
    <label className="row">
      <span>{label}</span>
      <input type="text" value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

function Section({ title, children }) {
  return (
    <details open={window.innerWidth > 1080}>
      <summary>{title}</summary>
      <div>{children}</div>
    </details>
  )
}

function CodePanel({ settings }) {
  const [language, setLanguage] = useState('jsx')
  const [copied, setCopied] = useState(false)
  const snippet = toSnippet(settings, language)

  async function copySnippet() {
    await navigator.clipboard.writeText(snippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <section>
      <header>
        <h2>Code</h2>
        <Segmented
          label="Language"
          value={language}
          options={[
            ['jsx', 'JavaScript'],
            ['tsx', 'TypeScript'],
          ]}
          onChange={setLanguage}
        />
        <button type="button" onClick={copySnippet}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </header>
      <pre>{snippet}</pre>
    </section>
  )
}

function EventsPanel({ calls, log }) {
  return (
    <section>
      <header>
        <h2>Events</h2>
        <p className="calls">
          RPC requests <strong>{calls.rpc}</strong> · Wallet requests <strong>{calls.wallet}</strong>
        </p>
      </header>
      {log.length === 0 ? (
        <p className="empty">onConnect, onError and onDisconnect calls show up here.</p>
      ) : (
        <ul>
          {log.map((item) => (
            <li key={item.id}>
              <time>{item.time}</time> {item.text}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Studio() {
  const [settings, setSettings] = useState(DEFAULTS)
  const [scope, setScope] = useState('shared')
  const [run, setRun] = useState(0)
  const [log, setLog] = useState([])
  const [calls, setCalls] = useState(NO_CALLS)
  const [scenarioId, setScenarioId] = useState(
    () => findScenario(new URLSearchParams(window.location.search).get('scenario')).id,
  )
  const [device, setDevice] = useState(() => findScenario(scenarioId).device ?? 'desktop')
  const frame = useRef(null)
  const logId = useRef(0)

  const scenario = findScenario(scenarioId)
  const { isPhone, size } = DEVICES[device]
  const frameKey = `${scenarioId}-${device}-${run}`
  const url = (current) =>
    `/preview.html?scenario=${scenarioId}&phone=${isPhone ? 1 : 0}#${encodeURIComponent(JSON.stringify(current))}`
  const frameUrl = useMemo(() => url(settings), [frameKey])
  const colorBase = PRESET_COLORS[scope === 'shared' ? (settings.mode === 'light' ? 'light' : 'dark') : scope]

  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: 'settings', payload: settings }, window.location.origin)
  }, [settings])

  useEffect(() => {
    setLog([])
    setCalls(NO_CALLS)
  }, [frameKey])

  useEffect(() => {
    const onMessage = ({ source, data }) => {
      if (source !== frame.current?.contentWindow) return
      if (data?.type === 'calls') setCalls({ ...data.payload })
      if (data?.type !== 'log') return
      logId.current += 1
      const entry = { id: logId.current, time: new Date().toLocaleTimeString(), text: data.payload }
      setLog((items) => [entry, ...items].slice(0, 30))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const update = (patch) => setSettings((current) => ({ ...current, ...patch }))
  const updateButton = (patch) => update({ button: { ...settings.button, ...patch } })
  const toggle = (name) => ({ checked: settings[name], onChange: (value) => update({ [name]: value }) })
  const restart = () => setRun((value) => value + 1)

  function setColor(name, value) {
    const colors = { ...settings[scope] }
    if (value) colors[name] = value
    else delete colors[name]
    update({ [scope]: colors })
  }

  function start(id) {
    window.history.replaceState(null, '', `?scenario=${id}`)
    setScenarioId(id)
    setDevice(findScenario(id).device ?? 'desktop')
    restart()
  }

  function moveWallet(id, step) {
    const wallets = [...settings.wallets]
    const from = wallets.indexOf(id)
    wallets.splice(from, 1)
    wallets.splice(from + step, 0, id)
    update({ wallets })
  }

  const walletRows = [
    ...settings.wallets,
    ...Object.keys(WALLET_NAMES).filter((id) => !settings.wallets.includes(id)),
  ]

  return (
    <div className="studio">
      <nav className="scenarios" aria-label="Scenarios">
        <h1>lightwallet-kit</h1>
        <p className="source">Running from {__LIBRARY_SOURCE__}/</p>
        <select aria-label="Scenario" value={scenarioId} onChange={(event) => start(event.target.value)}>
          {GROUPS.map((group) => (
            <optgroup key={group} label={group}>
              {SCENARIOS.filter((item) => item.group === group).map(({ id, title }) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {GROUPS.map((group) => (
          <section key={group}>
            <h2>{group}</h2>
            {SCENARIOS.filter((item) => item.group === group).map(({ id, title }) => (
              <button key={id} type="button" aria-current={id === scenarioId || undefined} onClick={() => start(id)}>
                {title}
              </button>
            ))}
          </section>
        ))}
      </nav>

      <main>
        <div className="toolbar">
          <p>{scenario.expect}</p>
          <select aria-label="Device" value={device} onChange={(event) => setDevice(event.target.value)}>
            {Object.entries(DEVICES).map(([id, { label }]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <button type="button" onClick={restart}>
            Restart
          </button>
          <a href={url(settings)} target="_blank" rel="noreferrer">
            Open in tab
          </a>
        </div>
        <div className="stage" data-framed={Boolean(size)}>
          <iframe
            key={frameKey}
            ref={frame}
            src={frameUrl}
            title="Preview"
            allow="clipboard-write"
            style={size ? { width: size[0], height: size[1] } : undefined}
          />
        </div>
        <div className="output">
          <CodePanel settings={settings} />
          <EventsPanel calls={calls} log={log} />
        </div>
      </main>

      <aside className="controls" aria-label="Settings">
        <Section title="Mode and colors">
          <Segmented
            label="Mode"
            value={settings.mode}
            options={[
              ['dark', 'Dark'],
              ['light', 'Light'],
              ['auto', 'Auto'],
            ]}
            onChange={(mode) => update({ mode })}
          />
          <Toggle label="Switch in the modal" {...toggle('showThemeToggle')} />
          <Segmented
            label="Colors apply to"
            value={scope}
            options={[
              ['shared', 'Both modes'],
              ['dark', 'Dark only'],
              ['light', 'Light only'],
            ]}
            onChange={setScope}
          />
          <div className="swatches">
            {ACCENTS.map((color) => (
              <button
                key={color}
                type="button"
                style={{ background: color }}
                aria-label={`Accent ${color}`}
                aria-pressed={settings[scope].accent === color}
                onClick={() => setColor('accent', color)}
              />
            ))}
          </div>
          {Object.keys(colorBase).map((name) => (
            <div className="row" key={name}>
              <label htmlFor={`color-${name}`}>{name}</label>
              {settings[scope][name] ? (
                <button type="button" className="link" onClick={() => setColor(name, null)}>
                  Reset
                </button>
              ) : null}
              <input
                id={`color-${name}`}
                type="color"
                value={settings[scope][name] ?? settings.shared[name] ?? colorBase[name]}
                onChange={(event) => setColor(name, event.target.value)}
              />
            </div>
          ))}
        </Section>

        <Section title="Size and font">
          <Range label="Modal radius" max={44} value={settings.radius} onChange={(radius) => update({ radius })} />
          <Range
            label="Button radius"
            max={24}
            value={settings.buttonRadius}
            onChange={(buttonRadius) => update({ buttonRadius })}
          />
          <Range
            label="Modal width"
            min={320}
            max={520}
            value={settings.width}
            onChange={(width) => update({ width })}
          />
          <Range
            label="Font size"
            min={13}
            max={22}
            value={settings.fontSize}
            onChange={(fontSize) => update({ fontSize })}
          />
          <label className="row">
            <span>Font</span>
            <select value={settings.fontFamily} onChange={(event) => update({ fontFamily: event.target.value })}>
              {Object.entries(FONTS).map(([name, value]) => (
                <option key={name} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </Section>

        <Section title="Welcome and QR code">
          <Segmented
            label="Welcome screen"
            value={settings.showWelcome}
            options={[
              [true, 'Once'],
              ['always', 'Always'],
              [false, 'Off'],
            ]}
            onChange={(showWelcome) => update({ showWelcome })}
          />
          <Text
            label="App name"
            value={settings.appName}
            placeholder="Your dApp"
            onChange={(appName) => update({ appName })}
          />
          <Toggle label="QR code" {...toggle('showQrCode')} />
        </Section>

        <Section title="Connect button">
          <Segmented
            label="Button size"
            value={settings.button.size}
            options={[
              ['sm', 'Small'],
              ['md', 'Medium'],
              ['lg', 'Large'],
            ]}
            onChange={(buttonSize) => updateButton({ size: buttonSize })}
          />
          <Toggle
            label="Balance in button"
            checked={settings.button.showBalance}
            onChange={(showBalance) => updateButton({ showBalance })}
          />
          <Text
            label="Label"
            value={settings.button.label}
            placeholder="Connect Wallet"
            onChange={(label) => updateButton({ label })}
          />
        </Section>

        <Section title="Wallets">
          {walletRows.map((id) => {
            const index = settings.wallets.indexOf(id)
            const isActive = index !== -1
            return (
              <div className="row" key={id}>
                <label>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={() =>
                      update({
                        wallets: isActive ? settings.wallets.filter((item) => item !== id) : [...settings.wallets, id],
                      })
                    }
                  />
                  {WALLET_NAMES[id]}
                </label>
                <button
                  type="button"
                  className="link"
                  disabled={!isActive || index === 0}
                  aria-label={`Move ${WALLET_NAMES[id]} up`}
                  onClick={() => moveWallet(id, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="link"
                  disabled={!isActive || index === settings.wallets.length - 1}
                  aria-label={`Move ${WALLET_NAMES[id]} down`}
                  onClick={() => moveWallet(id, 1)}
                >
                  ↓
                </button>
              </div>
            )
          })}
          <Toggle label="Other wallets" {...toggle('showOtherWallets')} />
          <Toggle label="Balance in account" {...toggle('showBalance')} />
        </Section>

        <button type="button" className="reset" onClick={() => setSettings(DEFAULTS)}>
          Reset settings
        </button>
      </aside>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<Studio />)
